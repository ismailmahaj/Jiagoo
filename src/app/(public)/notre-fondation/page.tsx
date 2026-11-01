import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { Section } from "@/components/site/section";
import { StatusBanner } from "@/components/site/status-banner";
import { siteConfig } from "@/lib/site-config";
import { foundationHistory, values } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Notre fondation",
  description: "Mission, vision, approche et valeurs de la Fondation Hassen Jiagoo.",
};

export default function NotreFondationPage() {
  const { institutional } = siteConfig;

  return (
    <>
      <PageHero eyebrow="À propos" title="Notre fondation">
        Une action éducative ancrée à Maurice, portée par l’écoute et la proximité.
      </PageHero>

      <Section className="bg-fhj-cream">
        <h2 className="font-display text-2xl font-semibold text-fhj-navy md:text-3xl">Notre histoire et notre mission</h2>
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-fhj-ink/85 md:text-lg">{foundationHistory}</p>
      </Section>

      <Section className="bg-fhj-section">
        <div className="grid gap-8 md:grid-cols-3">
          {[
            {
              t: "Notre mission",
              b: "Rendre l’accompagnement éducatif plus accessible aux jeunes issus des minorités mauriciennes en situation de précarité.",
            },
            {
              t: "Notre vision",
              b: "Permettre à chaque jeune de construire son avenir grâce à l’éducation, à la confiance et à un suivi adapté.",
            },
            {
              t: "Notre approche",
              b: "Proximité, écoute et suivi régulier, dans le respect de l’histoire et des besoins réels des familles.",
            },
          ].map((x) => (
            <article key={x.t} className="rounded-2xl border border-fhj-navy/10 bg-white p-7 shadow-sm">
              <h3 className="font-display text-xl font-semibold text-fhj-navy">{x.t}</h3>
              <p className="mt-3 text-sm leading-relaxed text-fhj-ink/75">{x.b}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section className="bg-fhj-cream">
        <h2 className="font-display text-2xl font-semibold text-fhj-navy md:text-3xl">Nos valeurs</h2>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {values.map((v) => (
            <article key={v.title}>
              <div className="h-1 w-10 bg-fhj-gold" aria-hidden />
              <h3 className="mt-4 font-display text-xl font-semibold text-fhj-navy">{v.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-fhj-ink/75">{v.body}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section className="bg-fhj-section">
        <h2 className="font-display text-2xl font-semibold text-fhj-navy">Gouvernance et documents</h2>
        <p className="mt-3 max-w-2xl text-sm text-fhj-ink/75">
          Les sections suivantes seront publiées uniquement lorsque leurs contenus auront été validés par la fondation.
        </p>
        <div className="mt-8 space-y-4">
          {!institutional.presidencyMessage && (
            <StatusBanner>
              <strong className="font-semibold">Mot de la présidence</strong> — contenu non publié. Aucune biographie ni
              date de création inventée.
            </StatusBanner>
          )}
          {institutional.leadership.length === 0 && (
            <StatusBanner>
              <strong className="font-semibold">Équipe dirigeante</strong> — liste non publiée tant que les noms et rôles
              ne sont pas validés.
            </StatusBanner>
          )}
          {!institutional.governanceNote && (
            <StatusBanner>
              <strong className="font-semibold">Gouvernance</strong> — description institutionnelle en attente de
              validation. Aucun statut juridique inventé.
            </StatusBanner>
          )}
          {institutional.documents.length === 0 && (
            <StatusBanner>
              <strong className="font-semibold">Documents institutionnels</strong> — aucun document disponible pour le
              moment.
            </StatusBanner>
          )}
        </div>
      </Section>
    </>
  );
}
