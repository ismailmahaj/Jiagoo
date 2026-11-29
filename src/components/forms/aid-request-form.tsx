"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckboxField, Field, inputClass } from "@/components/forms/field";

const AID_OPTIONS = [
  { value: "soutien_scolaire", label: "Soutien scolaire" },
  { value: "aides_scolaires", label: "Aides liées à la scolarité" },
  { value: "mentorat", label: "Mentorat et orientation" },
  { value: "autre", label: "Autre (préciser dans la description)" },
];

type Fields = Record<string, string[] | undefined>;

export function AidRequestForm() {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Fields>({});

  const [requesterProfile, setRequesterProfile] = useState("parent");
  const [contactFirstName, setContactFirstName] = useState("");
  const [contactLastName, setContactLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredContact, setPreferredContact] = useState("email");
  const [locality, setLocality] = useState("");
  const [beneficiaryAge, setBeneficiaryAge] = useState("");
  const [schoolLevel, setSchoolLevel] = useState("");
  const [aidTypes, setAidTypes] = useState<string[]>([]);
  const [needDescription, setNeedDescription] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [website, setWebsite] = useState("");

  const toggleAid = (v: string) => {
    setAidTypes((prev) => (prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]));
  };

  const fieldError = (key: string) => fields[key]?.[0];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFields({});
    setLoading(true);
    try {
      const res = await fetch("/api/inquiries/aid", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requesterProfile,
          contactFirstName,
          contactLastName,
          email,
          phone,
          preferredContact,
          locality,
          beneficiaryAge,
          schoolLevel,
          aidTypes,
          needDescription,
          privacyAccepted: privacyAccepted || undefined,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Envoi impossible.");
        if (data.fields) setFields(data.fields as Fields);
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
        <h2 className="font-display text-2xl font-semibold text-fhj-navy">Demande reçue</h2>
        <p className="mt-3 text-sm leading-relaxed text-fhj-ink/80">
          Merci. Votre demande a bien été enregistrée. Elle ne constitue pas une acceptation : notre équipe pourra vous
          contacter pour mieux comprendre vos besoins et étudier les possibilités d’accompagnement.
        </p>
        <Link href="/" className="mt-6 inline-block text-sm font-medium text-fhj-navy underline-offset-2 hover:underline">
          Retour à l’accueil
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5 rounded-2xl border border-fhj-navy/10 bg-white p-6 shadow-sm md:p-8" noValidate>
      <p className="text-sm text-fhj-muted">Les champs marqués d’un * sont obligatoires. Pour un bénéficiaire mineur, le formulaire doit être rempli par un parent ou représentant légal.</p>

      <Field id="profile" label="Profil du demandeur" required error={fieldError("requesterProfile")}>
        <select id="profile" className={inputClass} value={requesterProfile} onChange={(e) => setRequesterProfile(e.target.value)} required>
          <option value="parent">Parent ou représentant légal</option>
          <option value="etudiant_majeur">Étudiant majeur</option>
        </select>
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="fn" label="Prénom de contact" required error={fieldError("contactFirstName")}>
          <input id="fn" className={inputClass} value={contactFirstName} onChange={(e) => setContactFirstName(e.target.value)} required autoComplete="given-name" />
        </Field>
        <Field id="ln" label="Nom de contact" required error={fieldError("contactLastName")}>
          <input id="ln" className={inputClass} value={contactLastName} onChange={(e) => setContactLastName(e.target.value)} required autoComplete="family-name" />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="email" label="E-mail" error={fieldError("email")} hint="Au moins un e-mail ou un téléphone.">
          <input id="email" type="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </Field>
        <Field id="phone" label="Téléphone" error={fieldError("phone")}>
          <input id="phone" type="tel" className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
        </Field>
      </div>

      <Field id="pref" label="Moyen de contact préféré" required>
        <select id="pref" className={inputClass} value={preferredContact} onChange={(e) => setPreferredContact(e.target.value)}>
          <option value="email">E-mail</option>
          <option value="telephone">Téléphone</option>
        </select>
      </Field>

      <Field id="locality" label="Localité ou région" required error={fieldError("locality")}>
        <input id="locality" className={inputClass} value={locality} onChange={(e) => setLocality(e.target.value)} required />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="age" label="Tranche d’âge du bénéficiaire" required error={fieldError("beneficiaryAge")}>
          <select id="age" className={inputClass} value={beneficiaryAge} onChange={(e) => setBeneficiaryAge(e.target.value)} required>
            <option value="">Choisir…</option>
            <option value="moins_12">Moins de 12 ans</option>
            <option value="12_15">12–15 ans</option>
            <option value="16_18">16–18 ans</option>
            <option value="18_plus">18 ans et plus</option>
          </select>
        </Field>
        <Field id="level" label="Niveau scolaire" required error={fieldError("schoolLevel")}>
          <input id="level" className={inputClass} value={schoolLevel} onChange={(e) => setSchoolLevel(e.target.value)} placeholder="Ex. Form 4, HSC, première année universitaire…" required />
        </Field>
      </div>

      <fieldset>
        <legend className="text-sm font-medium text-fhj-ink">
          Type d’aide souhaitée <span className="text-fhj-navy">*</span>
        </legend>
        <div className="mt-3 space-y-2">
          {AID_OPTIONS.map((o) => (
            <label key={o.value} className="flex items-center gap-2 text-sm text-fhj-ink">
              <input type="checkbox" checked={aidTypes.includes(o.value)} onChange={() => toggleAid(o.value)} className="h-4 w-4 rounded border-fhj-navy/30" />
              {o.label}
            </label>
          ))}
        </div>
        {fieldError("aidTypes") && (
          <p className="mt-1 text-sm text-red-700" role="alert">
            {fieldError("aidTypes")}
          </p>
        )}
      </fieldset>

      <Field id="need" label="Description courte du besoin" required error={fieldError("needDescription")}>
        <textarea id="need" rows={5} className={inputClass} value={needDescription} onChange={(e) => setNeedDescription(e.target.value)} required />
      </Field>

      <CheckboxField id="privacy" checked={privacyAccepted} onChange={setPrivacyAccepted} error={fieldError("privacyAccepted")}>
        J’ai lu l’information sur le traitement des données personnelles (
        <Link href="/confidentialite" className="underline underline-offset-2">
          confidentialité
        </Link>
        ). *
      </CheckboxField>

      {/* Honeypot anti-spam */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Site web</label>
        <input id="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-full bg-fhj-navy py-3.5 text-sm font-semibold text-fhj-cream disabled:opacity-60 md:w-auto md:px-10"
      >
        {loading ? "Envoi en cours…" : "Envoyer ma demande"}
      </button>
    </form>
  );
}
