"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Block = {
  id: string;
  type: string;
  sortOrder: number;
  visible: boolean;
  content: Record<string, unknown>;
};

type Revision = { id: string; label: string | null; createdAt: string };

const BLOCK_TYPES = [
  "hero",
  "text",
  "image",
  "actions_grid",
  "faq",
  "testimonials",
  "stats",
  "documents",
  "book",
  "donate_cta",
] as const;

export function CmsPageEditor({
  pageId,
  slug,
  initialTitle,
  initialMetaTitle,
  initialMetaDescription,
  initialStatus,
  initialBlocks,
  revisions,
}: {
  pageId: string;
  slug: string;
  initialTitle: string;
  initialMetaTitle: string;
  initialMetaDescription: string;
  initialStatus: string;
  initialBlocks: Block[];
  revisions: Revision[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initialTitle);
  const [metaTitle, setMetaTitle] = useState(initialMetaTitle);
  const [metaDescription, setMetaDescription] = useState(initialMetaDescription);
  const [status, setStatus] = useState(initialStatus);
  const [blocks, setBlocks] = useState(initialBlocks);
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function updateBlock(id: string, patch: Partial<Block>) {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  }

  function move(id: string, dir: -1 | 1) {
    setBlocks((prev) => {
      const sorted = [...prev].sort((a, b) => a.sortOrder - b.sortOrder);
      const i = sorted.findIndex((b) => b.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= sorted.length) return prev;
      const tmp = sorted[i].sortOrder;
      sorted[i] = { ...sorted[i], sortOrder: sorted[j].sortOrder };
      sorted[j] = { ...sorted[j], sortOrder: tmp };
      return sorted;
    });
  }

  function addBlock(type: string) {
    const sortOrder = blocks.length ? Math.max(...blocks.map((b) => b.sortOrder)) + 1 : 0;
    setBlocks((prev) => [
      ...prev,
      {
        id: `new-${crypto.randomUUID()}`,
        type,
        sortOrder,
        visible: true,
        content: type === "hero" ? { title: "", subtitle: "" } : { body: "" },
      },
    ]);
  }

  function removeBlock(id: string) {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  }

  async function save(publish: boolean) {
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/cms/page", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pageId,
          title,
          metaTitle,
          metaDescription,
          status: publish ? "PUBLISHED" : status === "PUBLISHED" && !publish ? "DRAFT" : status,
          publish,
          blocks: blocks.map((b, i) => ({
            id: b.id.startsWith("new-") ? undefined : b.id,
            type: b.type,
            sortOrder: i,
            visible: b.visible,
            content: b.content,
          })),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) setMsg(data.error || "Erreur");
      else {
        setMsg(publish ? "Publié." : "Brouillon enregistré.");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  async function restore(revisionId: string) {
    if (!confirm("Restaurer cette version ?")) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/cms/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pageId, revisionId }),
      });
      if (res.ok) router.refresh();
      else setMsg("Restauration impossible");
    } finally {
      setLoading(false);
    }
  }

  const sorted = [...blocks].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="mt-8 space-y-8">
      <div className="grid gap-4 rounded-2xl border border-fhj-navy/10 bg-white p-6 md:grid-cols-2">
        <label className="text-sm">
          Titre
          <input className="mt-1 w-full rounded border border-fhj-navy/20 px-3 py-2" value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label className="text-sm">
          Meta titre
          <input className="mt-1 w-full rounded border border-fhj-navy/20 px-3 py-2" value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} />
        </label>
        <label className="text-sm md:col-span-2">
          Meta description
          <textarea className="mt-1 w-full rounded border border-fhj-navy/20 px-3 py-2" rows={2} value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} />
        </label>
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-semibold text-fhj-navy">Sections</h2>
          <select
            className="rounded border border-fhj-navy/20 px-2 py-1 text-sm"
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) {
                addBlock(e.target.value);
                e.target.value = "";
              }
            }}
          >
            <option value="">Ajouter un bloc…</option>
            {BLOCK_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {sorted.map((b) => (
          <div key={b.id} className="rounded-xl border border-fhj-navy/10 bg-white p-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded bg-fhj-section px-2 py-1 font-mono">{b.type}</span>
              <label className="flex items-center gap-1">
                <input type="checkbox" checked={b.visible} onChange={(e) => updateBlock(b.id, { visible: e.target.checked })} />
                Visible
              </label>
              <button type="button" className="underline" onClick={() => move(b.id, -1)}>
                ↑
              </button>
              <button type="button" className="underline" onClick={() => move(b.id, 1)}>
                ↓
              </button>
              <button type="button" className="text-red-700 underline" onClick={() => removeBlock(b.id)}>
                Supprimer
              </button>
            </div>
            <textarea
              className="mt-3 w-full rounded border border-fhj-navy/20 px-3 py-2 font-mono text-xs"
              rows={6}
              value={JSON.stringify(b.content, null, 2)}
              onChange={(e) => {
                try {
                  updateBlock(b.id, { content: JSON.parse(e.target.value) as Record<string, unknown> });
                } catch {
                  /* ignore while typing */
                }
              }}
            />
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <button type="button" disabled={loading} onClick={() => save(false)} className="rounded-md border border-fhj-navy/20 px-4 py-2 text-sm font-semibold disabled:opacity-50">
          Enregistrer brouillon
        </button>
        <a href={`/preview/${slug}`} target="_blank" rel="noopener noreferrer" className="rounded-md border border-fhj-navy/20 px-4 py-2 text-sm font-semibold">
          Prévisualiser
        </a>
        <button type="button" disabled={loading} onClick={() => save(true)} className="rounded-md bg-fhj-gold px-4 py-2 text-sm font-semibold text-fhj-navy-deep disabled:opacity-50">
          Publier
        </button>
      </div>
      {msg && <p className="text-sm text-fhj-navy">{msg}</p>}

      <div>
        <h2 className="text-lg font-semibold text-fhj-navy">Historique</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {revisions.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 rounded border border-fhj-navy/10 bg-white px-3 py-2">
              <span>
                {r.label || "Version"} · {new Date(r.createdAt).toLocaleString("fr-BE")}
              </span>
              <button type="button" className="text-xs font-medium underline" onClick={() => restore(r.id)}>
                Restaurer
              </button>
            </li>
          ))}
          {revisions.length === 0 && <li className="text-fhj-muted">Aucune révision.</li>}
        </ul>
      </div>
    </div>
  );
}
