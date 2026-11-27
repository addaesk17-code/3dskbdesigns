"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  forgotPasswordAction,
  resetPasswordAction,
  signUpAction,
  userSignInAction,
  type AuthState,
} from "@/app/account-actions";

function Notice({ state }: { state: AuthState }) {
  if (state?.error) return <p role="alert" className="rounded-xl border-2 border-red-600 bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>;
  if (state?.ok) return <p role="status" className="rounded-xl border-2 border-night bg-brand/20 px-3 py-2 text-sm text-night">{state.ok}</p>;
  return null;
}

function Field({ label, ...input }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={input.id} className="label">{label}</label>
      <input required className="field" {...input} />
    </div>
  );
}

function CodeField() {
  return <Field id="otp" name="otp" label="6-digit code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]*" maxLength={10} />;
}

function Done({ state }: { state: AuthState }) {
  return (
    <div className="mt-8 space-y-5">
      <Notice state={state} />
      <Link href="/sign-in" className="btn-primary w-full py-3 text-base">Sign in</Link>
    </div>
  );
}

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUpAction, null);
  if (state?.step === "reset" && state.email) return <ResetForm email={state.email} first={state} label="Choose a password (8+ characters)" />;
  return (
    <form action={action} className="mt-8 space-y-5">
      <Field id="name" name="name" label="Your name" autoComplete="name" maxLength={80} />
      <Field id="email" name="email" label="Email" type="email" autoComplete="email" maxLength={200} />
      <p className="text-sm text-night/60">We&apos;ll email you a code to confirm it&apos;s you, then you choose a password.</p>
      <Notice state={state} />
      <button type="submit" disabled={pending} className="btn-primary w-full py-3 text-base">
        {pending ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}

export function UserSignInForm() {
  const [state, action, pending] = useActionState(userSignInAction, null);
  return (
    <form action={action} className="mt-8 space-y-5">
      <Field id="email" name="email" label="Email" type="email" autoComplete="email" maxLength={200} />
      <Field id="password" name="password" label="Password" type="password" autoComplete="current-password" />
      <Notice state={state} />
      <button type="submit" disabled={pending} className="btn-primary w-full py-3 text-base">
        {pending ? "Signing in…" : "Sign in"}
      </button>
      <Link href="/forgot-password" className="block text-center text-sm text-night/60 underline-offset-4 hover:underline">
        Forgot your password?
      </Link>
    </form>
  );
}

/** Enter the emailed code and a new password (sign-up step 2 and forgot password). */
function ResetForm({ email, first, label = "New password (8+ characters)" }: { email: string; first: AuthState; label?: string }) {
  const [state, action, pending] = useActionState(resetPasswordAction, first);
  if (state?.done) return <Done state={state} />;
  return (
    <form action={action} className="mt-8 space-y-5">
      <input type="hidden" name="email" value={email} />
      <p className="text-sm text-night/70">Code sent to <strong className="text-night">{email}</strong></p>
      <CodeField />
      <Field id="password" name="password" label={label} type="password" autoComplete="new-password" minLength={8} maxLength={128} />
      <Notice state={state} />
      <button type="submit" disabled={pending} className="btn-primary w-full py-3 text-base">
        {pending ? "Saving…" : "Save password"}
      </button>
      <button type="submit" name="intent" value="resend" formNoValidate disabled={pending} className="btn-ghost w-full">
        Send a new code
      </button>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(forgotPasswordAction, null);
  if (state?.step === "reset" && state.email) return <ResetForm email={state.email} first={state} />;
  return (
    <form action={action} className="mt-8 space-y-5">
      <Field id="email" name="email" label="Email" type="email" autoComplete="email" maxLength={200} />
      <Notice state={state} />
      <button type="submit" disabled={pending} className="btn-primary w-full py-3 text-base">
        {pending ? "Sending…" : "Email me a code"}
      </button>
    </form>
  );
}
