import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { Section } from "@/components/site/section";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Mentions légales — Fondation Hassen Jiagoo ASBL.",
};

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-fhj-navy/10 py-4">
      <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-fhj-navy/60">{label}</dt>
      <dd className="mt-1 text-sm text-fhj-ink">{value}</dd>
    </div>
  );
}

export default function MentionsLegalesPage() {
  const { legal, name, contact } = siteConfig;

  return (
    <>
      <PageHero title="Mentions légales" />
      <Section className="bg-fhj-cream">
        <div className="mx-auto max-w-3xl">
          <dl>
            <Row label="Nom du site" value={name} />
            <Row label="Éditeur" value={legal.entityName} />
            <Row label="Forme juridique" value={legal.legalForm} />
            <Row label="Numéro d’entreprise (BCE)" value={legal.registrationNumber} />
            <Row label="Pays d’enregistrement" value={legal.country} />
            <Row
              label="Siège social"
              value={contact.addressLines.join(", ")}
            />
            <Row label="Responsable de publication" value={legal.publisher} />
            <Row label="Contact" value={`${contact.email} · ${contact.phoneInternational}`} />
            <Row label="Hébergeur" value={legal.hostName} />
            <Row label="Adresse de l’hébergeur" value={legal.hostAddress} />
          </dl>
          <p className="mt-8 text-sm leading-relaxed text-fhj-ink/75">
            {siteConfig.institutional.governanceNote} Les informations d’entreprise ci-dessus doivent être vérifiées
            auprès de la Banque-Carrefour des Entreprises (BCE) belge. La date de constitution de l’entité ne permet
            pas à elle seule de déduire l’ancienneté de la mission actuelle.
          </p>
        </div>
      </Section>
    </>
  );
}
