// A template remounts on every navigation, so each page glides in (CSS only, no JS needed).
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return <div className="animate-fade-up">{children}</div>;
}
