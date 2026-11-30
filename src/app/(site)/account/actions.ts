"use server";

import { unstable_rethrow } from "next/navigation";
import { getAuth } from "@/lib/auth/server";
import { requireUser } from "@/lib/auth/user";
import { MAX_MESSAGE, saveAvatar, savePhone, sendMyMessage, type ChatMessage } from "@/lib/chat";
import { deleteImageKitFiles, uploadImageKitFile } from "@/lib/imagekit-admin";
import { isPhone } from "@/lib/links";
import { attempt, clearEvents, forget, hashKey } from "@/lib/rate-limit";

// Everything a signed-in customer can change from /account. Each action starts with
// requireUser(), so it only ever acts on the caller's own account.

export type FormResult = { ok?: string; error?: string; name?: string; phone?: string } | null;

const TRY_AGAIN = "Something went wrong. Please try again in a moment.";

/** Logs the failure and returns a friendly message; redirects pass straight through. */
function failed(e: unknown): { error: string } {
  unstable_rethrow(e);
  console.error("[account]", e instanceof Error ? e.message : e);
  return { error: TRY_AGAIN };
}

// ---------- messages ----------

export async function sendMessageAction(text: string): Promise<{ message?: ChatMessage; error?: string }> {
  const user = await requireUser();
  const body = typeof text === "string" ? text.trim() : "";
  if (!body) return { error: "Write a message first." };
  if (body.length > MAX_MESSAGE) return { error: `Keep messages under ${MAX_MESSAGE} characters.` };
  try {
    const key = hashKey(user.id);
    if ((await attempt("chat", [key], 30, 10)).over) return { error: "You're sending messages very fast. Wait a few minutes." };
    return { message: await sendMyMessage(user, body) };
  } catch (e) {
    return failed(e);
  }
}

// ---------- profile ----------

function str(form: FormData, key: string, max: number): string {
  const v = form.get(key);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export async function saveProfileAction(_prev: FormResult, form: FormData): Promise<FormResult> {
  const user = await requireUser();
  const name = str(form, "name", 80);
  const phone = str(form, "phone", 30);
  // React clears the form after each submit, so every answer carries what was typed.
  const typed = { name, phone };
  if (!name) return { ...typed, error: "Enter your name." };
  if (phone && !isPhone(phone)) return { ...typed, error: "Enter a phone number with digits only, like +233 55 123 4567." };
  try {
    const { error } = await getAuth().updateUser({ name });
    if (error) return { ...typed, error: TRY_AGAIN };
    await savePhone(user, phone);
    return { ...typed, ok: "Saved." };
  } catch (e) {
    return { ...typed, ...failed(e) };
  }
}

export async function changePasswordAction(_prev: FormResult, form: FormData): Promise<FormResult> {
  const user = await requireUser();
  const current = form.get("current_password");
  const next = form.get("new_password");
  if (typeof current !== "string" || !current || typeof next !== "string") return { error: "Fill in both passwords." };
  if (next.length < 8 || next.length > 128) return { error: "Use a new password of 8 to 128 characters." };
  try {
    // Recorded before the password is checked, so a burst or a failed write can't skip the limit.
    const key = hashKey(user.id);
    const tried = await attempt("change-pw", [key], 5, 15);
    if (tried.over) return { error: "Too many attempts. Try again in 15 minutes." };
    const { error } = await getAuth().changePassword({ currentPassword: current, newPassword: next, revokeOtherSessions: true });
    if (error) {
      if ((error.status ?? 0) >= 500) {
        await forget(tried.ids); // an outage isn't a wrong guess
        return { error: TRY_AGAIN };
      }
      return { error: error.code === "weak_password" ? "Use a new password of 8 to 128 characters." : "Your current password is wrong." };
    }
    await clearEvents("change-pw", key);
    return { ok: "Password changed. You've been signed out on your other devices." };
  } catch (e) {
    return failed(e);
  }
}

// ---------- profile photo ----------

const MAX_AVATAR = 400 * 1024; // the browser shrinks photos to 256px first, so real ones are ~30 KB

/** Only real JPEG, PNG or WebP bytes, whatever the browser claims the type is. */
function imageType(b: Uint8Array): "jpg" | "png" | "webp" | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "png";
  const ascii = (from: number, to: number) => String.fromCharCode(...b.slice(from, to));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
  return null;
}

export async function saveAvatarAction(form: FormData): Promise<{ url?: string; error?: string }> {
  const user = await requireUser();
  const file = form.get("photo");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a photo." };
  if (file.size > MAX_AVATAR) return { error: "That photo is too big." };
  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const ext = imageType(bytes);
    if (!ext) return { error: "Use a JPEG, PNG or WebP photo." };
    const key = hashKey(user.id);
    if ((await attempt("avatar", [key], 10, 60)).over) return { error: "Too many photo changes. Try again later." };

    const uploaded = await uploadImageKitFile(new Blob([bytes]), `avatar.${ext}`, `/customers/${user.id}`);
    const replaced = await saveAvatar(user, uploaded.url, uploaded.fileId);
    // The new photo is saved; a failed cleanup must not turn that into an error.
    if (replaced) await deleteImageKitFiles([replaced]).catch((e) => console.warn("[account] old photo not deleted", e));
    return { url: uploaded.url };
  } catch (e) {
    return failed(e);
  }
}
