"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function CreatePageForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function create() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/cms/page", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, slug: slug || title.toLowerCase().replace(/\s+/g, "-") }),
      });
      const data = (await res.json()) as { error?: string; pageId?: string };
      if (!res.ok || !data.pageId) setError(data.error || "Échec");
      else router.push(`/admin/cms/pages/${data.pageId}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-fhj-navy/10 bg-white p-4">
      <label className="text-sm">
        Titre
        <input className="mt-1 block rounded border border-fhj-navy/20 px-3 py-2" value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label className="text-sm">
        URL
        <input
          className="mt-1 block rounded border border-fhj-navy/20 px-3 py-2 font-mono text-xs"
          placeholder="ma-page"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
        />
      </label>
      <button
        type="button"
        disabled={loading || !title}
        onClick={create}
        className="rounded-md bg-fhj-navy px-4 py-2 text-sm font-semibold text-fhj-cream disabled:opacity-50"
      >
        Créer une page
      </button>
      {error && <p className="w-full text-sm text-red-700">{error}</p>}
    </div>
  );
}
