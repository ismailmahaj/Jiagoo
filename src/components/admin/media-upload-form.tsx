"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const ACCEPT = "image/jpeg,image/png,image/webp,image/gif,application/pdf";
const MAX_BYTES = 8 * 1024 * 1024;

export function MediaUploadForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = e.currentTarget;
    const fd = new FormData(form);
    const file = fd.get("file");
    if (!(file instanceof File) || !file.size) {
      setError("Choisissez un fichier.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("Fichier trop volumineux (max 8 Mo).");
      return;
    }
    if (!ACCEPT.split(",").includes(file.type)) {
      setError("Format non autorisé.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/admin/medias/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) setError(data.error || "Échec");
      else {
        form.reset();
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-xl space-y-3 rounded-2xl border border-fhj-navy/10 bg-white p-6">
      <label className="block text-sm">
        Fichier (JPEG, PNG, WebP, GIF, PDF — 8 Mo max)
        <input name="file" type="file" accept={ACCEPT} className="mt-1 block w-full text-sm" required />
      </label>
      <label className="block text-sm">
        Texte alternatif
        <input name="alt" className="mt-1 w-full rounded border border-fhj-navy/20 px-3 py-2" />
      </label>
      <label className="block text-sm">
        Droits / autorisation de publication
        <textarea name="rightsNote" rows={2} className="mt-1 w-full rounded border border-fhj-navy/20 px-3 py-2" />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input name="publicationOk" type="checkbox" value="1" />
        Autorisation de publication confirmée
      </label>
      {error && <p className="text-sm text-red-700">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="rounded-md bg-fhj-navy px-4 py-2 text-sm font-semibold text-fhj-cream disabled:opacity-50"
      >
        {loading ? "Envoi…" : "Importer"}
      </button>
    </form>
  );
}
