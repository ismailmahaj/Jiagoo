"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  initial: {
    nav: { items: { href: string; label: string }[] };
    contact: Record<string, unknown>;
    branding: Record<string, unknown>;
    donations: { once: number[]; monthly: number[]; monthlyCustomEnabled: boolean };
    footer: { blurb: string; extraLinks: { href: string; label: string }[] };
  };
};

export function SettingsForm({ initial }: Props) {
  const router = useRouter();
  const [navJson, setNavJson] = useState(JSON.stringify(initial.nav, null, 2));
  const [contactJson, setContactJson] = useState(JSON.stringify(initial.contact, null, 2));
  const [brandingJson, setBrandingJson] = useState(JSON.stringify(initial.branding, null, 2));
  const [donOnce, setDonOnce] = useState(initial.donations.once.join(", "));
  const [donMonthly, setDonMonthly] = useState(initial.donations.monthly.join(", "));
  const [monthlyCustom, setMonthlyCustom] = useState(initial.donations.monthlyCustomEnabled);
  const [footerJson, setFooterJson] = useState(JSON.stringify(initial.footer, null, 2));
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function save() {
    setLoading(true);
    setMsg(null);
    try {
      const once = donOnce.split(",").map((s) => Number(s.trim())).filter((n) => n > 0);
      const monthly = donMonthly.split(",").map((s) => Number(s.trim())).filter((n) => n > 0);
      const res = await fetch("/api/admin/cms/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nav: JSON.parse(navJson),
          contact: JSON.parse(contactJson),
          branding: JSON.parse(brandingJson),
          footer: JSON.parse(footerJson),
          donations: { once, monthly, monthlyCustomEnabled: monthlyCustom },
        }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setMsg(data.error || "Erreur");
      } else {
        setMsg("Réglages enregistrés. Les montants suggérés n’affectent pas les abonnements déjà actifs.");
        router.refresh();
      }
    } catch {
      setMsg("JSON invalide");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-fhj-navy/10 bg-white p-5">
        <h2 className="font-semibold text-fhj-navy">Menu principal</h2>
        <textarea className="mt-3 w-full rounded border border-fhj-navy/20 p-3 font-mono text-xs" rows={8} value={navJson} onChange={(e) => setNavJson(e.target.value)} />
      </section>
      <section className="rounded-2xl border border-fhj-navy/10 bg-white p-5">
        <h2 className="font-semibold text-fhj-navy">Coordonnées</h2>
        <textarea className="mt-3 w-full rounded border border-fhj-navy/20 p-3 font-mono text-xs" rows={8} value={contactJson} onChange={(e) => setContactJson(e.target.value)} />
      </section>
      <section className="rounded-2xl border border-fhj-navy/10 bg-white p-5">
        <h2 className="font-semibold text-fhj-navy">Logo & couleurs (choix maîtrisés)</h2>
        <textarea className="mt-3 w-full rounded border border-fhj-navy/20 p-3 font-mono text-xs" rows={6} value={brandingJson} onChange={(e) => setBrandingJson(e.target.value)} />
      </section>
      <section className="rounded-2xl border border-fhj-navy/10 bg-white p-5">
        <h2 className="font-semibold text-fhj-navy">Dons — montants suggérés (€)</h2>
        <p className="mt-1 text-xs text-fhj-muted">Ne modifie jamais les prélèvements des abonnements existants.</p>
        <label className="mt-3 block text-sm">
          Ponctuels (séparés par des virgules)
          <input className="mt-1 w-full rounded border px-3 py-2" value={donOnce} onChange={(e) => setDonOnce(e.target.value)} />
        </label>
        <label className="mt-3 block text-sm">
          Mensuels
          <input className="mt-1 w-full rounded border px-3 py-2" value={donMonthly} onChange={(e) => setDonMonthly(e.target.value)} />
        </label>
        <label className="mt-3 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={monthlyCustom} onChange={(e) => setMonthlyCustom(e.target.checked)} />
          Autoriser montant libre mensuel
        </label>
      </section>
      <section className="rounded-2xl border border-fhj-navy/10 bg-white p-5">
        <h2 className="font-semibold text-fhj-navy">Pied de page</h2>
        <textarea className="mt-3 w-full rounded border border-fhj-navy/20 p-3 font-mono text-xs" rows={5} value={footerJson} onChange={(e) => setFooterJson(e.target.value)} />
      </section>
      <button type="button" disabled={loading} onClick={save} className="rounded-md bg-fhj-gold px-5 py-2.5 text-sm font-semibold text-fhj-navy-deep disabled:opacity-50">
        Enregistrer les réglages
      </button>
      {msg && <p className="text-sm text-fhj-navy">{msg}</p>}
    </div>
  );
}
