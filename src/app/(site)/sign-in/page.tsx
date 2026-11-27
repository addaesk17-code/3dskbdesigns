import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth-card";
import { UserSignInForm } from "@/components/auth-forms";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default function SignInPage() {
  return (
    <AuthCard title="Welcome" accent="back." intro="Sign in to message the designer and see your account.">
      <UserSignInForm />
      <p className="mt-6 text-center text-sm text-night/60">
        New here? <Link href="/sign-up" className="font-semibold text-night underline underline-offset-4">Create an account</Link>
      </p>
    </AuthCard>
  );
}
