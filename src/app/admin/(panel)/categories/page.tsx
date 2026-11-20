import { admin } from "@/lib/data";
import { deleteCategoryAction } from "../../actions";
import { ConfirmButton } from "@/components/confirm-button";
import { AddCategory } from "./add-category";

export default async function CategoriesPage() {
  const categories = await admin.categories();
  return (
    <div className="max-w-xl">
      <h1 className="font-display text-5xl leading-[0.9] font-black uppercase md:text-6xl">Categories</h1>
      <p className="mt-1 text-sm text-muted">These are the filters above your work. Deleting one keeps its projects (they become uncategorised).</p>
      <ul className="mt-6 divide-y divide-line panel">
        {categories.map((c) => (
          <li key={c.id} className="flex items-center justify-between px-4 py-3 text-sm">
            {c.name}
            <form action={deleteCategoryAction}>
              <input type="hidden" name="id" value={c.id} />
              <ConfirmButton message={`Delete the “${c.name}” category?`} className="btn-danger px-2 py-1 text-xs">Delete</ConfirmButton>
            </form>
          </li>
        ))}
      </ul>
      <AddCategory />
    </div>
  );
}
