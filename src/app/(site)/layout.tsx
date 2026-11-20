import { getContent } from "@/lib/data";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ScrollProgress } from "@/components/fx";
import { WhatsAppFab } from "@/components/whatsapp-fab";
import { whatsappHref } from "@/lib/links";

// Shared by the homepage and project pages. It stays mounted while moving between
// them, so the intro curtain only plays on the first visit, not on every click.
export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const c = await getContent();
  const wa = whatsappHref(c.contact.whatsapp, `Hi ${c.brand.name}, I'd like to talk about a design project.`);
  return (
    <div id="top" className="flex min-h-full flex-1 flex-col bg-night text-white">
      <div aria-hidden className="animate-curtain pointer-events-none fixed inset-0 z-[70] grid place-items-center bg-brand">
        <span className="font-display text-3xl font-extrabold tracking-tight text-night">{c.brand.name}</span>
      </div>
      <ScrollProgress />
      <SiteHeader name={c.brand.name} />
      <div className="flex-1">{children}</div>
      <SiteFooter name={c.brand.name} tagline={c.brand.tagline} contact={c.contact} />
      {wa && <WhatsAppFab href={wa} />}
    </div>
  );
}
