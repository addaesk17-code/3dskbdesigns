import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth-card";
import { requireUser } from "@/lib/auth/user";
import { userSignOutAction } from "@/app/account-actions";

export const metadata: Metadata = { title: "Your account", robots: { index: false, follow: false } };

export default function AccountPage() {
  return (
    <Suspense fallback={<AuthCard title="Your" accent="account." intro="Loading…">{null}</AuthCard>}>
      <Account />
    </Suspense>
  );
}

async function Account() {
  const user = await requireUser();
  return (
    <AuthCard title="Hi," accent={`${user.name.split(" ")[0] || "there"}.`} intro="This is your account.">
      <dl className="mt-8 space-y-4">
        <div>
          <dt className="label">Name</dt>
          <dd className="text-night">{user.name || "—"}</dd>
        </div>
        <div>
          <dt className="label">Email</dt>
          <dd className="break-all text-night">{user.email}</dd>
        </div>
      </dl>
      <form action={userSignOutAction} className="mt-8">
        <button type="submit" className="btn-ghost w-full">Sign out</button>
      </form>
    </AuthCard>
  );
}
