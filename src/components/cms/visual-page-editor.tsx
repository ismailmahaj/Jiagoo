"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CMS_BLOCK_LABELS,
  CMS_BLOCK_TYPES,
  defaultBlockContent,
  type CmsBlockType,
  isCmsBlockType,
} from "@/lib/cms-blocks";

type Block = {
  id: string;
  type: string;
  sortOrder: number;
  visible: boolean;
  content: Record<string, unknown>;
};

type Revision = { id: string; label: string | null; createdAt: string };

export function VisualPageEditor({
  pageId,
  initialSlug,
  initialTitle,
  initialMetaTitle,
  initialMetaDescription,
  initialStatus,
  initialIsHomepage,
  initialBlocks,
  revisions,
  focusBlockId,
}: {
  pageId: string;
  initialSlug: string;
  initialTitle: string;
  initialMetaTitle: string;
  initialMetaDescription: string;
  initialStatus: string;
  initialIsHomepage: boolean;
  initialBlocks: Block[];
  revisions: Revision[];
  focusBlockId?: string;
}) {
  const router = useRouter();
  const [slug, setSlug] = useState(initialSlug);
  const [title, setTitle] = useState(initialTitle);
  const [metaTitle, setMetaTitle] = useState(initialMetaTitle);
  const [metaDescription, setMetaDescription] = useState(initialMetaDescription);
  const [isHomepage, setIsHomepage] = useState(initialIsHomepage);
  const [blocks, setBlocks] = useState(initialBlocks);
  const [selectedId, setSelectedId] = useState<string | null>(focusBlockId || initialBlocks[0]?.id || null);
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");
  const [dragId, setDragId] = useState<string | null>(null);

  const sorted = useMemo(() => [...blocks].sort((a, b) => a.sortOrder - b.sortOrder), [blocks]);
  const selected = sorted.find((b) => b.id === selectedId) || null;

  function updateBlock(id: string, patch: Partial<Block>) {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  }

  function updateContent(id: string, key: string, value: unknown) {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, content: { ...b.content, [key]: value } } : b)),
    );
  }

  function reorder(fromId: string, toId: string) {
    setBlocks((prev) => {
      const list = [...prev].sort((a, b) => a.sortOrder - b.sortOrder);
      const from = list.findIndex((b) => b.id === fromId);
      const to = list.findIndex((b) => b.id === toId);
      if (from < 0 || to < 0 || from === to) return prev;
      const [item] = list.splice(from, 1);
      list.splice(to, 0, item);
      return list.map((b, i) => ({ ...b, sortOrder: i }));
    });
  }

  function move(id: string, dir: -1 | 1) {
    const list = [...sorted];
    const i = list.findIndex((b) => b.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= list.length) return;
    reorder(list[i].id, list[j].id);
  }

  function addBlock(type: CmsBlockType) {
    const id = `new-${crypto.randomUUID()}`;
    const sortOrder = sorted.length ? Math.max(...sorted.map((b) => b.sortOrder)) + 1 : 0;
    const block: Block = { id, type, sortOrder, visible: true, content: defaultBlockContent(type) };
    setBlocks((prev) => [...prev, block]);
    setSelectedId(id);
  }

  function duplicateBlock(id: string) {
    const src = blocks.find((b) => b.id === id);
    if (!src) return;
    const nid = `new-${crypto.randomUUID()}`;
    setBlocks((prev) => [
      ...prev,
      { ...src, id: nid, sortOrder: src.sortOrder + 1, content: { ...src.content } },
    ]);
    setSelectedId(nid);
  }

  function removeBlock(id: string) {
    if (!confirm("Supprimer ce bloc ?")) return;
    setBlocks((prev) => prev.filter((b) => b.id !== id));
    if (selectedId === id) setSelectedId(null);
  }

  async function save(action: "draft" | "publish") {
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/cms/page", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pageId,
          slug,
          title,
          metaTitle,
          metaDescription,
          isHomepage,
          publish: action === "publish",
          status: action === "publish" ? "PUBLISHED" : "DRAFT",
          blocks: sorted.map((b, i) => ({
            id: b.id.startsWith("new-") ? undefined : b.id,
            type: b.type,
            sortOrder: i,
            visible: b.visible,
            content: b.content,
          })),
        }),
      });
      const data = (await res.json()) as { error?: string; pageId?: string };
      if (!res.ok) setMsg(data.error || "Erreur d’enregistrement");
      else {
        setMsg(action === "publish" ? "Publié sur le site." : "Brouillon enregistré (non visible publiquement tant que non publié).");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  async function restore(revisionId: string) {
    if (!confirm("Restaurer cette version ? Les changements non publiés actuels seront sauvegardés dans l’historique.")) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/cms/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pageId, revisionId }),
      });
      if (res.ok) {
        setMsg("Version restaurée.");
        router.refresh();
      } else setMsg("Restauration impossible");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="sticky top-0 z-30 flex flex-wrap items-center gap-2 border-b border-fhj-navy/10 bg-fhj-cream/95 px-1 py-3 backdrop-blur">
        <button type="button" disabled={loading} onClick={() => save("draft")} className="rounded-md border border-fhj-navy/20 bg-white px-3 py-2 text-sm font-semibold disabled:opacity-50">
          Enregistrer brouillon
        </button>
        <a href={`/preview/${encodeURIComponent(slug)}`} target="_blank" rel="noreferrer" className="rounded-md border border-fhj-navy/20 bg-white px-3 py-2 text-sm font-semibold">
          Prévisualiser
        </a>
        <button type="button" disabled={loading} onClick={() => save("publish")} className="rounded-md bg-fhj-gold px-3 py-2 text-sm font-semibold text-fhj-navy-deep disabled:opacity-50">
          Publier
        </button>
        <span className="text-xs text-fhj-muted">Statut actuel : {initialStatus}</span>
        {msg && <span className="text-sm text-fhj-navy">{msg}</span>}
      </div>

      <div className="grid gap-4 rounded-2xl border border-fhj-navy/10 bg-white p-4 md:grid-cols-2">
        <label className="text-sm">
          Titre de la page
          <input className="mt-1 w-full rounded border border-fhj-navy/20 px-3 py-2" value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label className="text-sm">
          Adresse URL (slug)
          <input className="mt-1 w-full rounded border border-fhj-navy/20 px-3 py-2 font-mono text-xs" value={slug} onChange={(e) => setSlug(e.target.value.replace(/^\/+/, "").replace(/\s+/g, "-"))} />
        </label>
        <label className="text-sm">
          Meta titre SEO
          <input className="mt-1 w-full rounded border border-fhj-navy/20 px-3 py-2" value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} />
        </label>
        <label className="flex items-center gap-2 text-sm md:mt-6">
          <input type="checkbox" checked={isHomepage} onChange={(e) => setIsHomepage(e.target.checked)} />
          Définir comme page d’accueil
        </label>
        <label className="text-sm md:col-span-2">
          Meta description
          <textarea className="mt-1 w-full rounded border border-fhj-navy/20 px-3 py-2" rows={2} value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} />
        </label>
      </div>

      <div className="grid gap-4 lg:grid-cols-[260px_1fr_320px]">
        {/* Liste blocs */}
        <aside className="rounded-2xl border border-fhj-navy/10 bg-white p-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-fhj-navy/60">Sections</p>
          <ul className="space-y-1">
            {sorted.map((b) => (
              <li key={b.id}>
                <button
                  type="button"
                  draggable
                  onDragStart={() => setDragId(b.id)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragId) reorder(dragId, b.id);
                    setDragId(null);
                  }}
                  onClick={() => setSelectedId(b.id)}
                  className={`flex w-full items-center justify-between rounded-md px-2 py-2 text-left text-sm ${
                    selectedId === b.id ? "bg-fhj-navy text-fhj-cream" : "hover:bg-fhj-section"
                  }`}
                >
                  <span className="truncate">{CMS_BLOCK_LABELS[b.type as CmsBlockType] || b.type}</span>
                  {!b.visible && <span className="text-[10px] opacity-70">masqué</span>}
                </button>
              </li>
            ))}
          </ul>
          <select
            className="mt-3 w-full rounded border border-fhj-navy/20 px-2 py-2 text-sm"
            defaultValue=""
            onChange={(e) => {
              if (e.target.value && isCmsBlockType(e.target.value)) addBlock(e.target.value);
              e.target.value = "";
            }}
          >
            <option value="">Ajouter un bloc…</option>
            {CMS_BLOCK_TYPES.map((t) => (
              <option key={t} value={t}>
                {CMS_BLOCK_LABELS[t]}
              </option>
            ))}
          </select>
        </aside>

        {/* Aperçu simplifié */}
        <div className="rounded-2xl border border-fhj-navy/10 bg-fhj-section/40 p-4">
          <div className="mb-3 flex gap-2">
            <button type="button" onClick={() => setPreviewDevice("desktop")} className={`rounded px-2 py-1 text-xs ${previewDevice === "desktop" ? "bg-fhj-navy text-white" : "bg-white"}`}>
              Ordinateur
            </button>
            <button type="button" onClick={() => setPreviewDevice("mobile")} className={`rounded px-2 py-1 text-xs ${previewDevice === "mobile" ? "bg-fhj-navy text-white" : "bg-white"}`}>
              Mobile
            </button>
          </div>
          <div className={`mx-auto space-y-3 ${previewDevice === "mobile" ? "max-w-[360px]" : "max-w-3xl"}`}>
            {sorted.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedId(b.id)}
                className={`w-full rounded-lg border bg-white p-4 text-left ${selectedId === b.id ? "border-fhj-gold ring-2 ring-fhj-gold/40" : "border-fhj-navy/10"} ${!b.visible ? "opacity-50" : ""}`}
              >
                <p className="text-[10px] font-semibold uppercase text-fhj-muted">{CMS_BLOCK_LABELS[b.type as CmsBlockType] || b.type}</p>
                <p className="mt-1 truncate text-sm font-medium text-fhj-navy">
                  {String(b.content.title || b.content.eyebrow || b.content.body || "…").replace(/<[^>]+>/g, "").slice(0, 80)}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Propriétés du bloc */}
        <aside className="rounded-2xl border border-fhj-navy/10 bg-white p-4">
          {!selected ? (
            <p className="text-sm text-fhj-muted">Sélectionnez un bloc.</p>
          ) : (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-fhj-navy">{CMS_BLOCK_LABELS[selected.type as CmsBlockType] || selected.type}</p>
              <div className="flex flex-wrap gap-2 text-xs">
                <button type="button" className="rounded border px-2 py-1" onClick={() => move(selected.id, -1)}>
                  Monter
                </button>
                <button type="button" className="rounded border px-2 py-1" onClick={() => move(selected.id, 1)}>
                  Descendre
                </button>
                <button type="button" className="rounded border px-2 py-1" onClick={() => duplicateBlock(selected.id)}>
                  Dupliquer
                </button>
                <label className="flex items-center gap-1 rounded border px-2 py-1">
                  <input type="checkbox" checked={selected.visible} onChange={(e) => updateBlock(selected.id, { visible: e.target.checked })} />
                  Visible
                </label>
                <button type="button" className="rounded border border-red-200 px-2 py-1 text-red-800" onClick={() => removeBlock(selected.id)}>
                  Supprimer
                </button>
              </div>
              <BlockFields block={selected} onChange={(key, value) => updateContent(selected.id, key, value)} />
            </div>
          )}
        </aside>
      </div>

      <div className="rounded-2xl border border-fhj-navy/10 bg-white p-4">
        <h2 className="text-sm font-semibold text-fhj-navy">Historique des versions</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {revisions.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-2 border-b border-fhj-navy/5 py-2">
              <span>
                {r.label || "Version"} · {new Date(r.createdAt).toLocaleString("fr-BE")}
              </span>
              <button type="button" className="text-xs font-medium underline" onClick={() => restore(r.id)}>
                Restaurer
              </button>
            </li>
          ))}
          {revisions.length === 0 && <li className="text-fhj-muted">Aucune version encore.</li>}
        </ul>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  multiline,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
}) {
  return (
    <label className="block text-xs">
      {label}
      {multiline ? (
        <textarea className="mt-1 w-full rounded border border-fhj-navy/20 px-2 py-1.5 text-sm" rows={4} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className="mt-1 w-full rounded border border-fhj-navy/20 px-2 py-1.5 text-sm" value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}

function BlockFields({
  block,
  onChange,
}: {
  block: Block;
  onChange: (key: string, value: unknown) => void;
}) {
  const c = block.content;
  const s = (k: string) => String(c[k] ?? "");

  if (block.type === "donate") {
    return (
      <div className="space-y-2">
        <Field label="Titre" value={s("title")} onChange={(v) => onChange("title", v)} />
        <Field label="Introduction" value={s("intro")} onChange={(v) => onChange("intro", v)} multiline />
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" checked={c.showOnce !== false} onChange={(e) => onChange("showOnce", e.target.checked)} />
          Afficher don ponctuel
        </label>
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" checked={c.showMonthly !== false} onChange={(e) => onChange("showMonthly", e.target.checked)} />
          Afficher don mensuel
        </label>
        <p className="text-[11px] text-fhj-muted">Les montants se règlent dans Dons. Aucun code exécutable ici.</p>
      </div>
    );
  }

  if (block.type === "form") {
    return (
      <div className="space-y-2">
        <Field label="Titre" value={s("title")} onChange={(v) => onChange("title", v)} />
        <Field label="Introduction" value={s("intro")} onChange={(v) => onChange("intro", v)} multiline />
        <label className="block text-xs">
          Type de formulaire
          <select className="mt-1 w-full rounded border px-2 py-1.5 text-sm" value={s("formType") || "contact"} onChange={(e) => onChange("formType", e.target.value)}>
            <option value="contact">Contact</option>
            <option value="aid">Demande d’aide</option>
            <option value="volunteer">Bénévolat</option>
            <option value="partner">Partenariat</option>
          </select>
        </label>
      </div>
    );
  }

  if (block.type === "hero" || block.type === "cta" || block.type === "image_text" || block.type === "book") {
    return (
      <div className="max-h-[60vh] space-y-2 overflow-y-auto">
        {block.type === "hero" ? (
          <Field label="Sur-titre" value={s("eyebrow")} onChange={(v) => onChange("eyebrow", v)} />
        ) : null}
        <Field label="Titre" value={s("title")} onChange={(v) => onChange("title", v)} />
        <Field label="Sous-titre / texte" value={s("subtitle") || s("body") || s("description") || s("intro")} onChange={(v) => onChange(block.type === "book" ? "description" : block.type === "image_text" ? "body" : "subtitle", v)} multiline />
        <Field label="Image URL" value={s("imageUrl") || s("coverUrl")} onChange={(v) => onChange(block.type === "book" ? "coverUrl" : "imageUrl", v)} />
        <Field label="Texte alternatif image" value={s("imageAlt")} onChange={(v) => onChange("imageAlt", v)} />
        <Field label="Bouton principal — libellé" value={s("primaryLabel") || s("buttonLabel")} onChange={(v) => onChange(block.type === "image_text" ? "buttonLabel" : "primaryLabel", v)} />
        <Field label="Bouton principal — lien" value={s("primaryHref") || s("buttonHref") || s("href")} onChange={(v) => onChange(block.type === "book" ? "href" : block.type === "image_text" ? "buttonHref" : "primaryHref", v)} />
        {block.type === "hero" || block.type === "cta" ? (
          <>
            <Field label="Bouton secondaire — libellé" value={s("secondaryLabel")} onChange={(v) => onChange("secondaryLabel", v)} />
            <Field label="Bouton secondaire — lien" value={s("secondaryHref")} onChange={(v) => onChange("secondaryHref", v)} />
          </>
        ) : null}
        {block.type === "book" && <Field label="Note de soutien" value={s("supportNote")} onChange={(v) => onChange("supportNote", v)} multiline />}
      </div>
    );
  }

  if (block.type === "richtext") {
    return <Field label="Texte (HTML simple : p, strong, em, a, listes)" value={s("body")} onChange={(v) => onChange("body", v)} multiline />;
  }

  if (block.type === "actions" || block.type === "faq" || block.type === "testimonials" || block.type === "team" || block.type === "stats" || block.type === "documents" || block.type === "gallery") {
    return (
      <div className="space-y-2">
        <Field label="Titre" value={s("title")} onChange={(v) => onChange("title", v)} />
        {(block.type === "actions") && <Field label="Sous-titre" value={s("subtitle")} onChange={(v) => onChange("subtitle", v)} />}
        <label className="block text-xs">
          Éléments (JSON)
          <textarea
            className="mt-1 w-full rounded border border-fhj-navy/20 px-2 py-1.5 font-mono text-[11px]"
            rows={12}
            value={JSON.stringify(c.items || c.images || [], null, 2)}
            onChange={(e) => {
              try {
                const parsed = JSON.parse(e.target.value) as unknown;
                onChange(block.type === "gallery" ? "images" : "items", parsed);
              } catch {
                /* ignore */
              }
            }}
          />
        </label>
        <p className="text-[11px] text-fhj-muted">Ajoutez des objets dans la liste. Ex. FAQ : {`{"question":"…","answer":"…"}`}</p>
      </div>
    );
  }

  if (block.type === "video") {
    return (
      <div className="space-y-2">
        <Field label="Titre" value={s("title")} onChange={(v) => onChange("title", v)} />
        <Field label="URL vidéo (YouTube)" value={s("url")} onChange={(v) => onChange("url", v)} />
        <Field label="Légende" value={s("caption")} onChange={(v) => onChange("caption", v)} />
      </div>
    );
  }

  return (
    <label className="block text-xs">
      Contenu (JSON)
      <textarea
        className="mt-1 w-full rounded border px-2 py-1.5 font-mono text-[11px]"
        rows={10}
        value={JSON.stringify(c, null, 2)}
        onChange={(e) => {
          try {
            const parsed = JSON.parse(e.target.value) as Record<string, unknown>;
            Object.entries(parsed).forEach(([k, v]) => onChange(k, v));
          } catch {
            /* ignore */
          }
        }}
      />
    </label>
  );
}
