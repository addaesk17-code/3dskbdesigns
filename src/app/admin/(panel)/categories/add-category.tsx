"use client";

import { useActionState } from "react";
import { addCategoryAction } from "../../actions";

export function AddCategory() {
  const [state, action, pending] = useActionState(addCategoryAction, null);
  return (
    <form action={action} className="mt-4 flex flex-wrap items-center gap-2">
      <input name="name" aria-label="New category" placeholder="New category" maxLength={40} required className="field max-w-xs" />
      <button disabled={pending} className="btn-primary">Add</button>
      {state?.error && <p role="alert" className="w-full text-sm text-red-600">{state.error}</p>}
      {state?.ok && <p role="status" className="w-full text-sm text-green-700">{state.ok}</p>}
    </form>
  );
}
