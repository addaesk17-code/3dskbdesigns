"use server";

import { randomBytes } from "node:crypto";
import { redirect, unstable_rethrow } from "next/navigation";
import { getAuth } from "@/lib/auth/server";
import { clearSignedInHint, setSignedInHint } from "@/lib/auth/hint";
import { isEmail } from "@/lib/links";
import { attempt, clearEvents, clientIp, forget, hashKey } from "@/lib/rate-limit";

// Customer sign-up and sign-in, all on the server.
//
// A password is only ever set with a code emailed to the address, so whoever controls
// the inbox controls the account. Sign-up creates the account with a random password
// nobody knows, then the person sets their own with the code (which also verifies the
// email). Someone who registered the address first therefore keeps nothing.

export type AuthState = {
  error?: string;
  ok?: string;
  step?: "reset";
  email?: string;
  name?: string;
  done?: boolean;
} | null;

function str(form: FormData, key: string, max: number): string {
  const v = form.get(key);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

// Passwords are never trimmed; overlong ones are refused rather than cut.
function password(form: FormData): string {
  const v = form.get("password");
  return typeof v === "string" ? v : "";
}

const PASSWORD_RULE = "Use a password of 8 to 128 characters.";
const okPassword = (p: string) => p.length >= 8 && p.length <= 128;

const TOO_MANY = "Too many attempts. Try again in 15 minutes.";
const UNREACHABLE = "We couldn't reach the sign-in service. Please try again in a moment.";

/** Network failures and Neon outages come back as 5xx: they must not count as a wrong password or code. */
const outage = (error: { status?: number } | null) => (error?.status ?? 0) >= 500;

type OtpResult = { data: unknown; error: { code?: string; status?: number } | null };
type EmailOtp = {
  sendVerificationOtp(args: { email: string; type: "forget-password" }): Promise<OtpResult>;
  resetPassword(args: { email: string; otp: string; password: string }): Promise<OtpResult>;
};
// shortcut: @neon/auth 0.8.2 types `emailOtp` as unknown although the server proxies it; drop the cast once the SDK types it.
const emailOtp = () => getAuth().emailOtp as EmailOtp;

/** Emails a password code, at most 3 per 15 minutes per IP and per email. */
async function sendCode(email: string): Promise<string | null> {
  const keys = [hashKey(await clientIp()), hashKey(email)];
  if ((await attempt("otp-send", keys, 3, 15)).over) return TOO_MANY;
  await emailOtp().sendVerificationOtp({ email, type: "forget-password" });
  return null;
}

/**
 * Runs a form action, turning a database or network failure into a friendly message
 * instead of the error page. Nothing is skipped on failure: the rate-limit checks
 * throw before Neon is called, so an outage fails closed. Redirects pass through.
 */
async function friendly(
  action: (prev: AuthState, form: FormData) => Promise<AuthState>,
  prev: AuthState,
  form: FormData,
): Promise<AuthState> {
  // React clears a form after each submit, so an error sends back what was typed
  // (never the password) for the fields to start from.
  const typed = (res: AuthState): AuthState =>
    res?.error && !res.step ? { ...res, name: str(form, "name", 80), email: str(form, "email", 200) } : res;
  try {
    return typed(await action(prev, form));
  } catch (e) {
    unstable_rethrow(e);
    console.error("[account] action failed:", e instanceof Error ? e.message : e);
    return typed({ ...(prev?.step ? { step: prev.step, email: prev.email } : {}), error: UNREACHABLE });
  }
}

export async function signUpAction(prev: AuthState, form: FormData) {
  return friendly(signUp, prev, form);
}
export async function userSignInAction(prev: AuthState, form: FormData) {
  return friendly(signIn, prev, form);
}
export async function forgotPasswordAction(prev: AuthState, form: FormData) {
  return friendly(forgotPassword, prev, form);
}
export async function resetPasswordAction(prev: AuthState, form: FormData) {
  return friendly(resetPassword, prev, form);
}

// ---------- sign up ----------

async function signUp(_prev: AuthState, form: FormData): Promise<AuthState> {
  const name = str(form, "name", 80);
  const email = str(form, "email", 200).toLowerCase();
  if (!name) return { error: "Enter your name." };
  if (!isEmail(email)) return { error: "Enter a valid email address." };

  // Every attempt counts, so nobody can mass-create accounts from one address.
  const ipKey = hashKey(await clientIp());
  if ((await attempt("signup", [ipKey], 5, 60)).over) return { error: "Too many sign-ups. Try again in an hour." };

  const placeholder = randomBytes(32).toString("base64url");
  const { error } = await getAuth().signUp.email({ name, email, password: placeholder });
  // An existing email gets the same answer as a new one (Neon answers that way too), so
  // the form can't be used to find out who has an account. The SDK maps Better Auth's
  // codes to its own, e.g. user_already_exists.
  if (error && error.code !== "user_already_exists") {
    return { error: outage(error) ? UNREACHABLE : "We couldn't create your account. Please try again." };
  }
  const err = await sendCode(email);
  if (err) return { error: err };
  return { step: "reset", email, ok: "We've emailed you a 6-digit code. Enter it and choose your password." };
}

// ---------- sign in ----------

async function signIn(_prev: AuthState, form: FormData): Promise<AuthState> {
  const email = str(form, "email", 200).toLowerCase();
  const pw = password(form);
  if (!email || !pw) return { error: "Enter your email and password." };

  const ipKey = hashKey(await clientIp());
  const emailKey = hashKey(email);
  const tried = await attempt("user-login", [ipKey, emailKey], 5, 15);
  if (tried.over) return { error: TOO_MANY };

  const { error } = await getAuth().signIn.email({ email, password: pw });
  if (error) {
    if (outage(error)) {
      await forget(tried.ids); // an outage isn't a wrong guess
      return { error: UNREACHABLE };
    }
    // Only reached with the right password, which our sign-up never hands out before the
    // email is proven, so this is an account made outside the site.
    if (error.code === "email_not_confirmed") {
      return { error: "This account isn't set up yet. Use “Forgot your password?” to get a code." };
    }
    return { error: "Email or password is wrong." };
  }
  // A success drops only its own attempt from the IP's count (clearing the IP's would let
  // anyone with an account reset the limit between guesses at other accounts).
  // Best-effort: a cleanup hiccup must not report a sign-in that worked as a failure.
  await Promise.all([forget(tried.ids).catch(() => {}), clearEvents("user-login", emailKey).catch(() => {}), setSignedInHint()]);
  redirect("/account");
}

export async function userSignOutAction() {
  await Promise.all([getAuth().signOut(), clearSignedInHint()]);
  redirect("/");
}

// ---------- password (sign-up step 2, and forgot password) ----------

async function forgotPassword(_prev: AuthState, form: FormData): Promise<AuthState> {
  const email = str(form, "email", 200).toLowerCase();
  if (!isEmail(email)) return { error: "Enter a valid email address." };
  const err = await sendCode(email);
  if (err) return { error: err };
  // Same answer whether or not the account exists.
  return { step: "reset", email, ok: "If there's an account for that email, we've sent it a 6-digit code." };
}

async function resetPassword(_prev: AuthState, form: FormData): Promise<AuthState> {
  const email = str(form, "email", 200).toLowerCase();
  if (!isEmail(email)) return { error: "Something went wrong. Start again." };

  if (form.get("intent") === "resend") {
    const err = await sendCode(email);
    return err ? { step: "reset", email, error: err } : { step: "reset", email, ok: "New code sent. Check your inbox and spam folder." };
  }

  const otp = str(form, "otp", 10).replace(/\s/g, "");
  const pw = password(form);
  if (!/^\d{4,8}$/.test(otp)) return { step: "reset", email, error: "Enter the code from your email." };
  if (!okPassword(pw)) return { step: "reset", email, error: PASSWORD_RULE };
  // 10 wrong codes per IP in 15 minutes; Neon also limits tries per code.
  const ipKey = hashKey(await clientIp());
  const tried = await attempt("otp-check", [ipKey], 10, 15);
  if (tried.over) return { step: "reset", email, error: TOO_MANY };

  // Sets the password, verifies the email and signs out every other session.
  const { error } = await emailOtp().resetPassword({ email, otp, password: pw });
  // Only wrong codes count: outages and a rejected password (checked before the code) don't.
  if (!error || outage(error) || error.code === "weak_password") await forget(tried.ids).catch(() => {}); // best-effort
  if (outage(error)) return { step: "reset", email, error: UNREACHABLE };
  if (error) {
    if (error.code === "weak_password") return { step: "reset", email, error: PASSWORD_RULE };
    return { step: "reset", email, error: "That code is wrong or has expired. Send a new one if you need to." };
  }
  const signedIn = await getAuth().signIn.email({ email, password: pw });
  if (!signedIn.error) {
    await setSignedInHint();
    redirect("/account");
  }
  return { done: true, ok: "Password set. Sign in with your new password." };
}
