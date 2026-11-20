"use client";

import { useActionState, useState } from "react";
import { upload } from "@imagekit/next";
import type { Category, Media, Project } from "@/lib/content";
import { imageUrl, videoThumbUrl } from "@/lib/media";
import { saveProjectAction } from "../../actions";

// ImageKit free plan upload limits.
const MAX_IMAGE = 25 * 1024 * 1024;
const MAX_VIDEO = 100 * 1024 * 1024;

type Uploading = { name: string; progress: number };

export function ProjectForm({ categories, project }: { categories: Category[]; project?: Project }) {
  const [state, action, pending] = useActionState(saveProjectAction, null);
  const [media, setMedia] = useState<Media[]>(project?.media ?? []);
  const [uploading, setUploading] = useState<Uploading[]>([]);
  const [uploadError, setUploadError] = useState("");

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setUploadError("");
    for (const file of Array.from(files)) {
      const isVideo = file.type.startsWith("video/");
      if (!isVideo && !file.type.startsWith("image/")) {
        setUploadError(`${file.name}: only images and videos can be uploaded.`);
        continue;
      }
      if (file.size > (isVideo ? MAX_VIDEO : MAX_IMAGE)) {
        setUploadError(`${file.name} is too big (max ${isVideo ? "100" : "25"} MB).`);
        continue;
      }
      setUploading((u) => [...u, { name: file.name, progress: 0 }]);
      try {
        const res = await fetch("/api/imagekit-auth", { cache: "no-store" });
        if (!res.ok) throw new Error("Your session ended. Sign in again.");
        const { token, expire, signature } = await res.json();
        const result = await upload({
          file,
          fileName: file.name,
          token,
          expire,
          signature,
          publicKey: process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY!,
          folder: "/portfolio",
          useUniqueFileName: true,
          onProgress: (e) => {
            if (!e.lengthComputable) return;
            const progress = Math.round((e.loaded / e.total) * 100);
            setUploading((u) => u.map((x) => (x.name === file.name ? { ...x, progress } : x)));
          },
        });
        if (!result.url || !result.fileId) throw new Error("Upload failed.");
        setMedia((m) => [
          ...m,
          {
            kind: isVideo ? "video" : "image",
            url: result.url!,
            fileId: result.fileId!,
            width: result.width ?? null,
            height: result.height ?? null,
            alt: "",
          },
        ]);
      } catch (e) {
        setUploadError(`${file.name}: ${(e as Error).message}`);
      } finally {
        setUploading((u) => u.filter((x) => x.name !== file.name));
      }
    }
  }

  const move = (i: number, d: -1 | 1) =>
    setMedia((m) => {
      const j = i + d;
      if (j < 0 || j >= m.length) return m;
      const next = [...m];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  return (
    <form action={action} className="mt-6 space-y-6">
      {project && <input type="hidden" name="id" value={project.id} />}
      <input type="hidden" name="media" value={JSON.stringify(media)} />

      <section className="panel p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label" htmlFor="title">Title</label>
            <input id="title" name="title" required maxLength={120} defaultValue={project?.title} className="field" />
          </div>
          <div>
            <label className="label" htmlFor="categoryId">Category</label>
            <select id="categoryId" name="categoryId" defaultValue={project?.categoryId ?? ""} className="field">
              <option value="">No category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="client">Client (optional)</label>
            <input id="client" name="client" maxLength={120} defaultValue={project?.client} className="field" />
          </div>
          <div>
            <label className="label" htmlFor="year">Year</label>
            <input id="year" name="year" maxLength={10} defaultValue={project?.year ?? String(new Date().getFullYear())} className="field" />
          </div>
          <div>
            <label className="label" htmlFor="slug">Web address</label>
            <input id="slug" name="slug" maxLength={80} placeholder="made from the title" defaultValue={project?.slug} className="field" />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="summary">Short summary (shown on the card)</label>
            <input id="summary" name="summary" maxLength={300} defaultValue={project?.summary} className="field" />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="description">Project story (brief, idea, result)</label>
            <textarea id="description" name="description" rows={6} maxLength={5000} defaultValue={project?.description} className="field" />
          </div>
        </div>
      </section>

      <section className="panel p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">Images & videos</h2>
            <p className="text-xs text-muted">The first one is the cover. Images up to 25 MB, videos up to 100 MB.</p>
          </div>
          <label className="btn-ghost cursor-pointer">
            Upload files
            <input type="file" accept="image/*,video/*" multiple className="sr-only" onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} />
          </label>
        </div>

        {uploading.map((u) => (
          <div key={u.name} className="mt-3 text-xs">
            <p className="truncate">{u.name}</p>
            <div className="mt-1 h-1.5 overflow-hidden rounded bg-soft">
              <div className="h-full bg-brand transition-all" style={{ width: `${u.progress}%` }} />
            </div>
          </div>
        ))}
        {uploadError && <p role="alert" className="mt-3 text-sm text-red-600">{uploadError}</p>}

        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {media.map((m, i) => (
            <li key={m.fileId} className="overflow-hidden rounded-lg border border-line">
              <div className="relative aspect-[4/3] bg-soft">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.kind === "video" ? videoThumbUrl(m.url, 400) : imageUrl(m.url, 400)} alt="" className="h-full w-full object-cover" />
                {i === 0 && <span className="absolute left-2 top-2 rounded bg-brand px-2 py-0.5 text-xs font-bold">Cover</span>}
                {m.kind === "video" && <span className="absolute right-2 top-2 rounded bg-ink px-2 py-0.5 text-xs text-white">Video</span>}
              </div>
              <div className="space-y-2 p-2">
                <input
                  aria-label="Describe this image"
                  placeholder="Describe it (for accessibility)"
                  value={m.alt}
                  maxLength={200}
                  onChange={(e) => setMedia((all) => all.map((x, j) => (j === i ? { ...x, alt: e.target.value } : x)))}
                  className="field py-1 text-xs"
                />
                <div className="flex gap-1">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="btn-ghost px-2 py-1 text-xs" aria-label="Move earlier">←</button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === media.length - 1} className="btn-ghost px-2 py-1 text-xs" aria-label="Move later">→</button>
                  <button type="button" onClick={() => setMedia((all) => all.filter((_, j) => j !== i))} className="btn-danger ml-auto px-2 py-1 text-xs">Remove</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-wrap items-center gap-6 panel p-5 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="published" defaultChecked={project?.published ?? true} /> Show on the site
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="featured" defaultChecked={project?.featured} /> Featured (shown first)
        </label>
        <label className="flex items-center gap-2">
          Order <input type="number" name="sort" defaultValue={project?.sort ?? 0} className="field w-20 py-1" />
        </label>
      </section>

      <div className="flex items-center gap-4">
        <button type="submit" disabled={pending || uploading.length > 0} className="btn-primary">
          {pending ? "Saving…" : project ? "Save changes" : "Create project"}
        </button>
        {state?.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
        {state?.ok && <p role="status" className="text-sm text-green-700">{state.ok}</p>}
      </div>
    </form>
  );
}
