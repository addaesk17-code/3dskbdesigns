// Shapes of the editable site content, plus the defaults (taken from the
// original hand-written site) used to seed the database.

export type Service = { tag: string; title: string; description: string };
export type Step = { title: string; description: string };

export type SiteContent = {
  brand: { name: string; tagline: string };
  hero: { kicker: string; lines: string[]; intro: string };
  services: { kicker: string; title: string; intro: string; items: Service[] };
  work: { kicker: string; title: string; intro: string };
  about: {
    kicker: string;
    title: string;
    paragraphs: string[];
    approachTitle: string;
    approachText: string;
    values: string[];
  };
  process: { kicker: string; title: string; intro: string; steps: Step[] };
  contact: {
    kicker: string;
    title: string;
    text: string;
    email: string;
    phone: string;
    whatsapp: string;
    instagram: string;
    behance: string;
  };
};

export type Category = { id: number; slug: string; name: string; sort: number };

export type Media = {
  id?: number;
  kind: "image" | "video";
  url: string;
  fileId: string;
  width: number | null;
  height: number | null;
  alt: string;
};

export type Project = {
  id: number;
  slug: string;
  title: string;
  categoryId: number | null;
  categoryName: string | null;
  categorySlug: string | null;
  summary: string;
  description: string;
  client: string;
  year: string;
  featured: boolean;
  published: boolean;
  sort: number;
  cover: Media | null;
  media: Media[];
};

export type Message = {
  id: number;
  name: string;
  email: string;
  service: string;
  body: string;
  read: boolean;
  createdAt: string;
};

export const DEFAULT_CONTENT: SiteContent = {
  brand: { name: "3DSKB DESIGNS", tagline: "Design • Create • Inspire" },
  hero: {
    kicker: "Creative Graphic Design Studio",
    lines: ["Design.", "Create.", "Inspire."],
    intro:
      "We turn ideas into bold visual experiences. From branding and promotional designs to digital graphics, we help your business make a memorable impression.",
  },
  services: {
    kicker: "What We Do",
    title: "Creative Services, Built for Your Brand",
    intro:
      "Thoughtful design solutions to help you communicate clearly, look professional and stand out.",
    items: [
      { tag: "Branding", title: "Brand Identity & Logo Design", description: "Distinctive visual identities that make your brand memorable and recognizable." },
      { tag: "Promotion", title: "Flyer & Promotional Design", description: "Eye-catching flyers that share your offers, events and messages with clarity." },
      { tag: "Digital", title: "Social Media Graphics", description: "Scroll-stopping content graphics for social platforms and digital campaigns." },
      { tag: "Corporate", title: "Corporate Profile & Brochure", description: "Professional layouts that tell your company story and showcase your services." },
      { tag: "Print", title: "Poster & Banner Design", description: "Promotional visuals designed to attract attention in print and public spaces." },
      { tag: "Stationery", title: "Business Card & Stationery", description: "Coordinated business cards and stationery for a polished corporate image." },
      { tag: "Marketing", title: "Advertising & Marketing Design", description: "Creative campaign graphics that help promote products, services and ideas." },
      { tag: "Packaging", title: "Packaging & Product Labels", description: "Product packaging and labels that complement your product and brand." },
    ],
  },
  work: {
    kicker: "Selected Work",
    title: "Our Creative Projects",
    intro: "A selection of recent work across branding, print, digital and packaging.",
  },
  about: {
    kicker: "About 3DSKB Designs",
    title: "We bring your ideas to life.",
    paragraphs: [
      "3DSKB DESIGNS is a creative graphic design brand dedicated to transforming ideas into visually compelling designs. We create professional and impactful visuals for businesses, organisations and individuals.",
      "Our mission is to deliver creative design solutions that help brands communicate, connect and grow. We value originality, attention to detail and purposeful design.",
    ],
    approachTitle: "Creativity with Purpose.",
    approachText:
      "Great design goes beyond appearance. It tells a story, builds recognition, communicates value and helps brands connect with people.",
    values: ["Creativity", "Professionalism", "Quality", "Commitment"],
  },
  process: {
    kicker: "Simple & Collaborative",
    title: "Our Design Process",
    intro: "From first conversation to final files, we keep the process clear and collaborative.",
    steps: [
      { title: "Discover", description: "We learn about your goals, audience and design needs." },
      { title: "Plan", description: "We shape a creative direction for the project." },
      { title: "Create", description: "We craft your design with care and attention to detail." },
      { title: "Refine", description: "We review feedback and make agreed refinements." },
      { title: "Deliver", description: "We provide final artwork in agreed formats." },
    ],
  },
  contact: {
    kicker: "Have a project in mind?",
    title: "Let's Work Together.",
    text: "Have a design idea, business launch, event or campaign coming up? Tell us what you need. Let's create something that makes your brand stand out.",
    email: "",
    phone: "",
    whatsapp: "",
    instagram: "",
    behance: "",
  },
};

export const DEFAULT_CATEGORIES = [
  { slug: "branding", name: "Branding" },
  { slug: "flyers", name: "Flyers" },
  { slug: "social-media", name: "Social Media" },
  { slug: "corporate", name: "Corporate" },
  { slug: "print", name: "Print" },
  { slug: "packaging", name: "Packaging" },
];

/** Merge stored content over the defaults so new fields never come back undefined. */
export function withDefaults(stored: Partial<SiteContent> | null | undefined): SiteContent {
  const out = structuredClone(DEFAULT_CONTENT) as SiteContent;
  if (!stored || typeof stored !== "object") return out;
  for (const key of Object.keys(out) as (keyof SiteContent)[]) {
    const v = stored[key];
    if (v && typeof v === "object") Object.assign(out[key], v);
  }
  return out;
}
