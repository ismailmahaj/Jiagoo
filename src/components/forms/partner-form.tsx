"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckboxField, Field, inputClass } from "@/components/forms/field";

const TYPES = [
  { value: "financier", label: "Soutien financier" },
  { value: "materiel", label: "Dons de matériel" },
  { value: "competences", label: "Mécénat de compétences" },
  { value: "educatif", label: "Coopérations éducatives" },
];

export function PartnerForm() {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [organization, setOrganization] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [partnershipTypes, setPartnershipTypes] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [website, setWebsite] = useState("");

  const toggle = (v: string) => setPartnershipTypes((p) => (p.includes(v) ? p.filter((x) => x !== v) : [...p, v]));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/inquiries/partner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organization,
          contactName,
          email,
          partnershipTypes,
          message,
          privacyAccepted: privacyAccepted || undefined,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Envoi impossible.");
        setLoading(false);
        return;
      }
      setDone(true);
    } catch {
      setError("Erreur réseau. Votre saisie est conservée — réessayez.");
    }
    setLoading(false);
  };

  if (done) {
    return (
      <div className="rounded-2xl border border-fhj-navy/10 bg-white p-8 shadow-sm" role="status">
        <h3 className="font-display text-xl font-semibold text-fhj-navy">Message reçu</h3>
        <p className="mt-3 text-sm text-fhj-ink/80">Merci. Votre proposition de partenariat a bien été enregistrée. Nous pourrons vous recontacter pour en discuter.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <Field id="p-org" label="Organisation" required>
        <input id="p-org" className={inputClass} value={organization} onChange={(e) => setOrganization(e.target.value)} required />
      </Field>
      <Field id="p-name" label="Personne de contact" required>
        <input id="p-name" className={inputClass} value={contactName} onChange={(e) => setContactName(e.target.value)} required />
      </Field>
      <Field id="p-email" label="E-mail professionnel" required>
        <input id="p-email" type="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} required />
      </Field>
      <fieldset>
        <legend className="text-sm font-medium text-fhj-ink">
          Type de partenariat <span className="text-fhj-navy">*</span>
        </legend>
        <div className="mt-3 space-y-2">
          {TYPES.map((o) => (
            <label key={o.value} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={partnershipTypes.includes(o.value)} onChange={() => toggle(o.value)} className="h-4 w-4 rounded" />
              {o.label}
            </label>
          ))}
        </div>
      </fieldset>
      <Field id="p-msg" label="Message" required>
        <textarea id="p-msg" rows={5} className={inputClass} value={message} onChange={(e) => setMessage(e.target.value)} required />
      </Field>
      <CheckboxField id="p-priv" checked={privacyAccepted} onChange={setPrivacyAccepted}>
        J’ai lu l’information sur le traitement des données (
        <Link href="/confidentialite" className="underline underline-offset-2">
          confidentialité
        </Link>
        ). *
      </CheckboxField>
      <div className="hidden" aria-hidden>
        <input value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" />
      </div>
      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
          {error}
        </p>
      )}
      <button type="submit" disabled={loading} className="rounded-full bg-fhj-navy px-8 py-3 text-sm font-semibold text-fhj-cream disabled:opacity-60">
        {loading ? "Envoi…" : "Envoyer"}
      </button>
    </form>
  );
}
