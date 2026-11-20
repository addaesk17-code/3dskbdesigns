import Link from "next/link";
import { notFound } from "next/navigation";
import { admin } from "@/lib/data";
import { deleteProjectAction } from "../../../actions";
import { ProjectForm } from "../project-form";
import { ConfirmButton } from "@/components/confirm-button";

export default async function EditProjectPage({ params }: PageProps<"/admin/projects/[id]">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const [project, categories] = await Promise.all([admin.project(id), admin.categories()]);
  if (!project) notFound();
  return (
    <div className="max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-5xl leading-[0.9] font-black uppercase md:text-6xl">Edit project</h1>
        {project.published && (
          <Link href={`/work/${project.slug}`} target="_blank" className="text-sm text-muted hover:text-ink">
            View on site ↗
          </Link>
        )}
      </div>
      <ProjectForm categories={categories} project={project} />
      <form action={deleteProjectAction} className="mt-10 border-t border-line pt-6">
        <input type="hidden" name="id" value={project.id} />
        <p className="mb-2 text-sm text-muted">Deleting removes the project and its files for good.</p>
        <ConfirmButton message="Delete this project and its files? This can't be undone." className="btn-danger">Delete project</ConfirmButton>
      </form>
    </div>
  );
}
