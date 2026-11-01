"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckboxField, Field, inputClass } from "@/components/forms/field";

export function ContactForm() {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [website, setWebsite] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/inquiries/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          subject,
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
        <h2 className="font-display text-xl font-semibold text-fhj-navy">Message reçu</h2>
        <p className="mt-3 text-sm text-fhj-ink/80">Merci. Votre message a bien été enregistré. Nous pourrons vous répondre si un suivi est nécessaire.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5 rounded-2xl border border-fhj-navy/10 bg-white p-6 shadow-sm md:p-8" noValidate>
      <Field id="c-name" label="Nom" required>
        <input id="c-name" className={inputClass} value={name} onChange={(e) => setName(e.target.value)} required />
      </Field>
      <Field id="c-email" label="E-mail" required>
        <input id="c-email" type="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} required />
      </Field>
      <Field id="c-subj" label="Objet (facultatif)">
        <input id="c-subj" className={inputClass} value={subject} onChange={(e) => setSubject(e.target.value)} />
      </Field>
      <Field id="c-msg" label="Message" required>
        <textarea id="c-msg" rows={5} className={inputClass} value={message} onChange={(e) => setMessage(e.target.value)} required />
      </Field>
      <CheckboxField id="c-priv" checked={privacyAccepted} onChange={setPrivacyAccepted}>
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
