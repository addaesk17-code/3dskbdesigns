import type { SiteContent } from "./content";

// Plain addresses only: no ? & % / or spaces, so a value can't smuggle extra
// fields (like ?bcc=) into a mailto: link.
const EMAIL = /^[A-Za-z0-9._+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
const PHONE = /^\+?[\d\s()-]{5,30}$/;
const WEB = /^https?:\/\//i;

export const isEmail = (v: string) => EMAIL.test(v);
export const isPhone = (v: string) => PHONE.test(v);
export const isWebUrl = (v: string) => WEB.test(v);

/** wa.me chat link, optionally with a message already typed for the visitor. */
export function whatsappHref(number: string, text?: string): string | null {
  const digits = number.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) return null; // international numbers have at most 15 digits
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export function telHref(phone: string): string | null {
  return isPhone(phone) ? `tel:${phone.replace(/[^\d+]/g, "")}` : null;
}

/**
 * The contact links the admin has filled in, ready to render. Values are checked
 * again here (not only when saved), so an old or hand-edited row can't produce a bad link.
 */
export function socialLinks(c: SiteContent["contact"]) {
  const wa = whatsappHref(c.whatsapp);
  const tel = telHref(c.phone);
  return [
    isEmail(c.email) && { label: "Email", value: c.email, href: `mailto:${c.email}`, external: false },
    tel && { label: "Phone", value: c.phone, href: tel, external: false },
    wa && { label: "WhatsApp", value: c.whatsapp, href: wa, external: true },
    isWebUrl(c.instagram) && { label: "Instagram", value: "Instagram", href: c.instagram, external: true },
    isWebUrl(c.behance) && { label: "Behance", value: "Behance", href: c.behance, external: true },
  ].filter((l): l is { label: string; value: string; href: string; external: boolean } => !!l);
}
