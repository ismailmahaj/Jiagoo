import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { Section } from "@/components/site/section";
import { StatusBanner } from "@/components/site/status-banner";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Mentions légales — Fondation Hassen Jiagoo.",
};

function Row({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="border-b border-fhj-navy/10 py-4">
      <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-fhj-navy/60">{label}</dt>
      <dd className="mt-1 text-sm text-fhj-ink">{value ?? "À compléter — non publié"}</dd>
    </div>
  );
}

export default function MentionsLegalesPage() {
  const { legal, name } = siteConfig;
  const incomplete = !legal.entityName || !legal.hostName || !legal.publisher;

  return (
    <>
      <PageHero title="Mentions légales" />
      <Section className="bg-fhj-cream">
        <div className="mx-auto max-w-3xl">
          {incomplete && (
            <div className="mb-8">
              <StatusBanner>
                Texte préparatoire. Les champs manquants doivent être validés juridiquement avant de considérer cette
                page comme définitive. Ne pas présenter ces mentions comme complètes.
              </StatusBanner>
            </div>
          )}
          <dl>
            <Row label="Nom du site" value={name} />
            <Row label="Entité / statut juridique" value={legal.entityName} />
            <Row label="Numéro d’enregistrement" value={legal.registrationNumber} />
            <Row label="Responsable de publication" value={legal.publisher} />
            <Row label="Hébergeur" value={legal.hostName} />
            <Row label="Adresse de l’hébergeur" value={legal.hostAddress} />
          </dl>
          <p className="mt-8 text-sm leading-relaxed text-fhj-ink/75">
            Adapter le contenu au cadre applicable (droit mauricien et autres obligations effectivement applicables) après
            validation juridique.
          </p>
        </div>
      </Section>
    </>
  );
}
