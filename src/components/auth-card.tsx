/** The poster-style card shared by the sign-in, sign-up, password and account pages. */
export function AuthCard({ title, accent, intro, children }: { title: string; accent: string; intro: string; children: React.ReactNode }) {
  return (
    <main className="grain relative overflow-hidden px-4 pt-32 pb-24 md:pt-40">
      <div aria-hidden className="animate-float pointer-events-none absolute -top-40 -right-32 size-[460px] rounded-full bg-brand/25 blur-[120px]" />
      <div className="relative mx-auto w-full max-w-md">
        <div className="rounded-[28px] border-2 border-night bg-cream p-8 text-night shadow-[12px_12px_0_var(--color-brand)] md:p-10">
          <h1 className="font-display text-5xl leading-[0.85] font-black uppercase md:text-6xl">
            {title} <span className="font-serif font-normal normal-case italic text-brand-ink">{accent}</span>
          </h1>
          <p className="mt-3 font-serif text-xl text-night/60 italic">{intro}</p>
          {children}
        </div>
      </div>
    </main>
  );
}
