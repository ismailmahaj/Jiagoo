"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckboxField, Field, inputClass } from "@/components/forms/field";

const AREAS = [
  { value: "tutorat", label: "Tutorat et aide aux devoirs" },
  { value: "mentorat", label: "Mentorat et orientation" },
  { value: "logistique", label: "Soutien logistique" },
  { value: "communication", label: "Communication et compétences professionnelles" },
];

export function VolunteerForm() {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [locality, setLocality] = useState("");
  const [engagementAreas, setEngagementAreas] = useState<string[]>([]);
  const [experience, setExperience] = useState("");
  const [availability, setAvailability] = useState("");
  const [motivation, setMotivation] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [website, setWebsite] = useState("");

  const toggle = (v: string) => setEngagementAreas((p) => (p.includes(v) ? p.filter((x) => x !== v) : [...p, v]));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/inquiries/volunteer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          phone,
          locality,
          engagementAreas,
          experience,
          availability,
          motivation,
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
        <h3 className="font-display text-xl font-semibold text-fhj-navy">Candidature reçue</h3>
        <p className="mt-3 text-sm text-fhj-ink/80">
          Merci pour votre proposition. Nous avons bien reçu votre message. Les missions auprès de mineurs sont soumises
          au processus de sélection et aux règles de protection de la fondation, qui seront précisées avant toute
          affectation.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="v-fn" label="Prénom" required>
          <input id="v-fn" className={inputClass} value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
        </Field>
        <Field id="v-ln" label="Nom" required>
          <input id="v-ln" className={inputClass} value={lastName} onChange={(e) => setLastName(e.target.value)} required />
        </Field>
      </div>
      <Field id="v-email" label="E-mail" required>
        <input id="v-email" type="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} required />
      </Field>
      <Field id="v-phone" label="Téléphone (facultatif)">
        <input id="v-phone" type="tel" className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} />
      </Field>
      <Field id="v-loc" label="Localité" required>
        <input id="v-loc" className={inputClass} value={locality} onChange={(e) => setLocality(e.target.value)} required />
      </Field>
      <fieldset>
        <legend className="text-sm font-medium text-fhj-ink">
          Domaine d’engagement <span className="text-fhj-navy">*</span>
        </legend>
        <div className="mt-3 space-y-2">
          {AREAS.map((o) => (
            <label key={o.value} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={engagementAreas.includes(o.value)} onChange={() => toggle(o.value)} className="h-4 w-4 rounded" />
              {o.label}
            </label>
          ))}
        </div>
      </fieldset>
      <Field id="v-exp" label="Compétences ou expérience" required>
        <textarea id="v-exp" rows={3} className={inputClass} value={experience} onChange={(e) => setExperience(e.target.value)} required />
      </Field>
      <Field id="v-av" label="Disponibilités" required>
        <textarea id="v-av" rows={2} className={inputClass} value={availability} onChange={(e) => setAvailability(e.target.value)} required />
      </Field>
      <Field id="v-mot" label="Motivation" required>
        <textarea id="v-mot" rows={4} className={inputClass} value={motivation} onChange={(e) => setMotivation(e.target.value)} required />
      </Field>
      <CheckboxField id="v-priv" checked={privacyAccepted} onChange={setPrivacyAccepted}>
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
        {loading ? "Envoi…" : "Envoyer ma candidature"}
      </button>
    </form>
  );
}
