import { admin } from "@/lib/data";
import { ContentForm } from "./content-form";

export default async function ContentPage() {
  const content = await admin.content();
  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-5xl leading-[0.9] font-black uppercase md:text-6xl">Site content</h1>
      <p className="mt-1 text-sm text-muted">Edit the words on the homepage. Changes go live when you save.</p>
      <ContentForm initial={content} />
    </div>
  );
}
