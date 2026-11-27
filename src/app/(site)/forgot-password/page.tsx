import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth-card";
import { ForgotPasswordForm } from "@/components/auth-forms";

export const metadata: Metadata = { title: "Reset your password", robots: { index: false, follow: false } };

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="New" accent="password." intro="We'll email you a code to set a new one.">
      <ForgotPasswordForm />
      <p className="mt-6 text-center text-sm text-night/60">
        Remembered it? <Link href="/sign-in" className="font-semibold text-night underline underline-offset-4">Sign in</Link>
      </p>
    </AuthCard>
  );
}
