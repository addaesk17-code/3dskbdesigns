import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChatThread } from "@/components/chat-thread";
import { requireUser } from "@/lib/auth/user";
import { myMessages, myProfile } from "@/lib/chat";
import { imageUrl } from "@/lib/media";
import { userSignOutAction } from "@/app/account-actions";
import { sendMessageAction } from "./actions";
import { AvatarPicker, PasswordForm, ProfileForm } from "./profile-forms";

export const metadata: Metadata = { title: "Your account", robots: { index: false, follow: false } };

const TABS = [
  { id: "messages", label: "Messages" },
  { id: "downloads", label: "Downloads" },
  { id: "profile", label: "Profile" },
] as const;
type Tab = (typeof TABS)[number]["id"];

export default function AccountPage({ searchParams }: PageProps<"/account">) {
  return (
    <main className="grain relative overflow-hidden px-4 pt-32 pb-24 md:pt-40">
      <div aria-hidden className="animate-float pointer-events-none absolute -top-40 -right-32 size-[460px] rounded-full bg-brand/25 blur-[120px]" />
      <div className="relative mx-auto w-full max-w-3xl">
        <Suspense fallback={<p className="font-mono text-xs tracking-widest text-white/50 uppercase">Loading your account…</p>}>
          <Account searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function Account({ searchParams }: { searchParams: PageProps<"/account">["searchParams"] }) {
  const user = await requireUser();
  const asked = (await searchParams).tab;
  const tab: Tab = TABS.find((t) => t.id === asked)?.id ?? "messages";
  const profile = await myProfile(user);
  const first = profile.name.trim().split(/\s+/)[0] || "there";

  return (
    <>
      <div className="flex items-center gap-4">
        {profile.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl(profile.avatarUrl, 160)} alt="" className="size-16 rounded-full border-2 border-cream object-cover md:size-20" />
        ) : (
          <span aria-hidden className="grid size-16 place-items-center rounded-full border-2 border-cream bg-brand font-display text-3xl font-black text-night uppercase md:size-20">
            {first.charAt(0)}
          </span>
        )}
        <div>
          <h1 className="font-display text-5xl leading-[0.85] font-black text-white uppercase md:text-6xl">
            Hi, <span className="font-serif font-normal normal-case italic text-brand">{first}.</span>
          </h1>
          <p className="mt-1 font-serif text-lg text-white/60 italic">Your messages, downloads and details.</p>
        </div>
      </div>

      <nav aria-label="Account sections" className="-mx-4 mt-8 flex gap-2 overflow-x-auto px-4 pb-1">
        {TABS.map((t) => (
          <Link
            key={t.id}
            href={t.id === "messages" ? "/account" : `/account?tab=${t.id}`}
            aria-current={t.id === tab ? "page" : undefined}
            scroll={false}
            className={`rounded-full border-2 px-5 py-2 text-sm font-semibold whitespace-nowrap transition ${
              t.id === tab ? "border-brand bg-brand text-night" : "border-white/20 text-white/75 hover:border-white/50 hover:text-white"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      <section className="mt-6">
        {tab === "messages" && (
          <ChatThread
            initial={await myMessages(user)}
            me="user"
            pollUrl="/api/account/messages"
            send={sendMessageAction}
            customer={{ name: profile.name, avatarUrl: profile.avatarUrl }}
            empty="Say hello! Send a message and the designer will reply right here."
          />
        )}

        {tab === "downloads" && (
          <div className="rounded-[24px] border-2 border-dashed border-white/25 p-10 text-center text-white">
            <p className="font-display text-3xl font-black uppercase">Nothing here yet</p>
            <p className="mx-auto mt-2 max-w-sm text-white/65">
              Templates and files you buy will appear here, ready to download again or edit whenever you like.
            </p>
          </div>
        )}

        {tab === "profile" && (
          <div className="space-y-6">
            <Card title="Your details">
              <AvatarPicker name={profile.name} avatarUrl={profile.avatarUrl} />
              <div className="mt-8">
                <ProfileForm name={profile.name} email={profile.email} phone={profile.phone} />
              </div>
            </Card>
            <Card title="Password">
              <PasswordForm />
            </Card>
            <form action={userSignOutAction}>
              <button type="submit" className="btn border-white/40 text-white hover:border-white hover:bg-white hover:text-night">Sign out</button>
            </form>
          </div>
        )}
      </section>
    </>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[24px] border-2 border-night bg-cream p-6 text-night shadow-[8px_8px_0_var(--color-brand)] md:p-8">
      <h2 className="mb-6 font-display text-3xl leading-none font-black uppercase">{title}</h2>
      {children}
    </div>
  );
}
