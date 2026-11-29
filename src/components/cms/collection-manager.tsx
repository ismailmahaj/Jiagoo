"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Entry = {
  id: string;
  title: string;
  slug: string | null;
  status: string;
  sortOrder: number;
  data: Record<string, unknown>;
};

export function CollectionManager({
  collection,
  entries,
}: {
  collection: string;
  entries: Entry[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);

  async function create() {
    if (!title.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/cms/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collection,
          title,
          slug: title.toLowerCase().replace(/\s+/g, "-"),
          data: {},
          status: "DRAFT",
        }),
      });
      if (res.ok) {
        setTitle("");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  async function setStatus(id: string, status: "DRAFT" | "PUBLISHED") {
    await fetch("/api/admin/cms/entries", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    router.refresh();
  }

  async function remove(id: string) {
    if (!confirm("Supprimer cet élément ?")) return;
    await fetch(`/api/admin/cms/entries?id=${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 rounded-2xl border border-fhj-navy/10 bg-white p-4">
        <input
          className="rounded border border-fhj-navy/20 px-3 py-2 text-sm"
          placeholder="Nouveau titre"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button type="button" disabled={loading} onClick={create} className="rounded-md bg-fhj-navy px-4 py-2 text-sm font-semibold text-fhj-cream">
          Créer
        </button>
      </div>

      <ul className="divide-y rounded-2xl border border-fhj-navy/10 bg-white">
        {entries.map((e) => (
          <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
            <div>
              <p className="font-medium text-fhj-navy">{e.title}</p>
              <p className="text-xs text-fhj-muted">
                {e.status} {e.slug ? `· ${e.slug}` : ""}
              </p>
            </div>
            <div className="flex gap-2">
              {e.status !== "PUBLISHED" ? (
                <button type="button" className="rounded border px-2 py-1 text-xs" onClick={() => setStatus(e.id, "PUBLISHED")}>
                  Publier
                </button>
              ) : (
                <button type="button" className="rounded border px-2 py-1 text-xs" onClick={() => setStatus(e.id, "DRAFT")}>
                  Dépublier
                </button>
              )}
              <button type="button" className="rounded border border-red-200 px-2 py-1 text-xs text-red-800" onClick={() => remove(e.id)}>
                Supprimer
              </button>
            </div>
          </li>
        ))}
        {entries.length === 0 && <li className="px-4 py-8 text-center text-fhj-muted">Aucun élément.</li>}
      </ul>
    </div>
  );
}
