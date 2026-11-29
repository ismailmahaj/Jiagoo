"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function ImportContentButton() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function run() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/cms/import", { method: "POST" });
      const data = (await res.json()) as { error?: string; ok?: boolean };
      if (!res.ok) alert(data.error || "Échec");
      else router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      disabled={loading}
      onClick={run}
      className="rounded-md bg-fhj-navy px-4 py-2 text-sm font-semibold text-fhj-cream disabled:opacity-50"
    >
      {loading ? "Import…" : "Importer les contenus"}
    </button>
  );
}
