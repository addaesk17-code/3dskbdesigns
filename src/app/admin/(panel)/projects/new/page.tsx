import { admin } from "@/lib/data";
import { ProjectForm } from "../project-form";

export default async function NewProjectPage() {
  const categories = await admin.categories();
  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-5xl leading-[0.9] font-black uppercase md:text-6xl">Add a project</h1>
      <ProjectForm categories={categories} />
    </div>
  );
}
