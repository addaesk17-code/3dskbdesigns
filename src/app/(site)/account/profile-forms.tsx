"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { PasswordField } from "@/components/password-field";
import { imageUrl } from "@/lib/media";
import { changePasswordAction, saveAvatarAction, saveProfileAction, type FormResult } from "./actions";

function Notice({ state }: { state: FormResult }) {
  if (state?.error) return <p role="alert" className="rounded-xl border-2 border-red-600 bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>;
  if (state?.ok) return <p role="status" className="rounded-xl border-2 border-night bg-brand/20 px-3 py-2 text-sm text-night">{state.ok}</p>;
  return null;
}

/** Shrinks a photo to a 256px square in the browser, so only ~30 KB is sent. */
async function squareThumb(file: File): Promise<Blob> {
  const img = await createImageBitmap(file);
  const side = Math.min(img.width, img.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  canvas.getContext("2d")!.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 256, 256);
  img.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Couldn't read that photo."))), "image/webp", 0.85),
  );
}

export function AvatarPicker({ name, avatarUrl }: { name: string; avatarUrl: string }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState(avatarUrl);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const onFile = (file: File | undefined) => {
    if (!file) return;
    setError("");
    startTransition(async () => {
      try {
        const form = new FormData();
        form.set("photo", await squareThumb(file), "avatar");
        const res = await saveAvatarAction(form);
        if (res.url) {
          setUrl(res.url);
          router.refresh();
        } else setError(res.error ?? "Couldn't save that photo.");
      } catch {
        setError("Couldn't read that photo. Try a JPEG or PNG.");
      }
      if (input.current) input.current.value = "";
    });
  };

  return (
    <div className="flex items-center gap-5">
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageUrl(url, 192)} alt="" className="size-20 rounded-full border-2 border-night object-cover" />
      ) : (
        <span aria-hidden className="grid size-20 place-items-center rounded-full border-2 border-night bg-night font-display text-3xl font-black text-brand uppercase">
          {name.trim().charAt(0) || "?"}
        </span>
      )}
      <div>
        <input ref={input} id="photo" type="file" accept="image/*" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
        <label htmlFor="photo" className={`btn-ghost cursor-pointer ${pending ? "pointer-events-none opacity-50" : ""}`}>
          {pending ? "Uploading…" : url ? "Change photo" : "Add a photo"}
        </label>
        <p className="mt-2 text-xs text-night/55">Shown next to your messages.</p>
        {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
      </div>
    </div>
  );
}

export function ProfileForm({ name, email, phone }: { name: string; email: string; phone: string }) {
  const router = useRouter();
  const [state, action, pending] = useActionState(saveProfileAction, null);
  useEffect(() => {
    if (state?.ok) router.refresh(); // update the greeting and chat name
  }, [state, router]);
  return (
    <form action={action} className="space-y-5">
      <div>
        <label htmlFor="name" className="label">Name</label>
        <input id="name" name="name" defaultValue={state?.name ?? name} required maxLength={80} autoComplete="name" className="field" />
      </div>
      <div>
        <p className="label">Email</p>
        <p className="rounded-xl border-[1.5px] border-night/10 bg-cream px-3.5 py-2.5 text-sm text-night/70">{email}</p>
      </div>
      <div>
        <label htmlFor="phone" className="label">Phone / WhatsApp (optional)</label>
        <input id="phone" name="phone" type="tel" defaultValue={state?.phone ?? phone} maxLength={30} autoComplete="tel" placeholder="+233 55 123 4567" className="field" />
        <p className="mt-1.5 text-xs text-night/55">So the designer can call or WhatsApp you back.</p>
      </div>
      <Notice state={state} />
      <button type="submit" disabled={pending} className="btn-primary">{pending ? "Saving…" : "Save details"}</button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePasswordAction, null);
  return (
    <form action={action} className="space-y-5">
      <PasswordField id="current_password" name="current_password" label="Current password" autoComplete="current-password" />
      <PasswordField id="new_password" name="new_password" label="New password (8+ characters)" autoComplete="new-password" minLength={8} maxLength={128} />
      <Notice state={state} />
      <button type="submit" disabled={pending} className="btn-primary">{pending ? "Saving…" : "Change password"}</button>
    </form>
  );
}
