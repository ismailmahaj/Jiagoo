import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { Section } from "@/components/site/section";
import { siteConfig } from "@/lib/site-config";
import { foundationHistory, values } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Notre fondation",
  description: "Mission, vision, approche et valeurs de la Fondation Hassen Jiagoo.",
};

export default function NotreFondationPage() {
  const { institutional, legal, contact } = siteConfig;

  return (
    <>
      <PageHero eyebrow="À propos" title="Notre fondation">
        Une action éducative ancrée à Maurice, portée par une ASBL belge.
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
        <h2 className="font-display text-2xl font-semibold text-fhj-navy">Identité institutionnelle</h2>
        {institutional.governanceNote && (
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-fhj-ink/80">{institutional.governanceNote}</p>
        )}
        <dl className="mt-8 max-w-xl space-y-3 text-sm">
          <div>
            <dt className="font-medium text-fhj-navy">Forme juridique</dt>
            <dd className="text-fhj-ink/80">{legal.legalForm} — {legal.entityName}</dd>
          </div>
          <div>
            <dt className="font-medium text-fhj-navy">Numéro d’entreprise (BCE)</dt>
            <dd className="text-fhj-ink/80">{legal.registrationNumber}</dd>
          </div>
          <div>
            <dt className="font-medium text-fhj-navy">Siège</dt>
            <dd className="text-fhj-ink/80">{contact.addressLines.join(", ")}</dd>
          </div>
          <div>
            <dt className="font-medium text-fhj-navy">Zone d’action</dt>
            <dd className="text-fhj-ink/80">{contact.actionArea}</dd>
          </div>
        </dl>
        <p className="mt-6 max-w-2xl text-xs text-fhj-muted">
          Vérifiez les données BCE sur le site officiel belge. La date de constitution de l’entité ne permet pas à
          elle seule de déduire l’ancienneté de la mission actuelle.
        </p>

        {institutional.presidencyMessage && (
          <div className="mt-10 max-w-3xl">
            <h3 className="font-display text-xl font-semibold text-fhj-navy">Mot de la présidence</h3>
            <p className="mt-3 text-sm leading-relaxed text-fhj-ink/80">{institutional.presidencyMessage}</p>
          </div>
        )}

        {institutional.leadership.length > 0 && (
          <div className="mt-10">
            <h3 className="font-display text-xl font-semibold text-fhj-navy">Équipe et gouvernance</h3>
            <ul className="mt-4 space-y-2 text-sm">
              {institutional.leadership.map((m) => (
                <li key={`${m.name}-${m.role}`}>
                  <span className="font-medium text-fhj-navy">{m.name}</span>
                  <span className="text-fhj-ink/70"> — {m.role}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {institutional.documents.length > 0 && (
          <div className="mt-10">
            <h3 className="font-display text-xl font-semibold text-fhj-navy">Documents publics</h3>
            <ul className="mt-4 space-y-2 text-sm">
              {institutional.documents.map((d) => (
                <li key={d.href}>
                  <a href={d.href} className="font-medium text-fhj-navy underline-offset-2 hover:underline">
                    {d.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Section>
    </>
  );
}
