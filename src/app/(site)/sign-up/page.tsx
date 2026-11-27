import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth-card";
import { SignUpForm } from "@/components/auth-forms";

export const metadata: Metadata = { title: "Create an account", robots: { index: false, follow: false } };

export default function SignUpPage() {
  return (
    <AuthCard title="Join" accent="us." intro="Create an account to chat with the designer.">
      <SignUpForm />
      <p className="mt-6 text-center text-sm text-night/60">
        Already have an account? <Link href="/sign-in" className="font-semibold text-night underline underline-offset-4">Sign in</Link>
      </p>
    </AuthCard>
  );
}
