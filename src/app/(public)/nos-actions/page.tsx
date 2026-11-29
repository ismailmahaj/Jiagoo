import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { PageHero } from "@/components/site/page-hero";
import { Section } from "@/components/site/section";
import { programs } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Nos actions",
  description: "Soutien scolaire, aides liées à la scolarité, mentorat et orientation.",
};

export default function NosActionsPage() {
  const [scolaire, aides, mentorat] = programs;

  return (
    <>
      <PageHero eyebrow="Programmes" title="Nos actions">
        Trois programmes pour consolider les apprentissages, lever les freins matériels et accompagner les ambitions.
      </PageHero>

      <Section id={scolaire.id} className="bg-fhj-cream">
        <h2 className="font-display text-3xl font-semibold text-fhj-navy">{scolaire.title}</h2>
        <p className="mt-5 max-w-3xl text-base leading-relaxed text-fhj-ink/80">{scolaire.body}</p>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {scolaire.goals?.map((g) => (
            <li key={g} className="rounded-xl border border-fhj-navy/10 bg-white px-4 py-3 text-sm text-fhj-ink">
              {g}
            </li>
          ))}
        </ul>
        <div className="mt-8">
          <ButtonLink href="/demander-de-laide">Demander un accompagnement</ButtonLink>
        </div>
      </Section>

      {/* Ancre historique #bourses conservée pour les anciennes URL */}
      <Section id={aides.id} className="bg-fhj-section scroll-mt-24">
        <span id="bourses" className="sr-only" aria-hidden />
        <h2 className="font-display text-3xl font-semibold text-fhj-navy">{aides.title}</h2>
        <p className="mt-5 max-w-3xl text-base leading-relaxed text-fhj-ink/80">{aides.body}</p>
        <div className="mt-8 max-w-3xl">
          <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-fhj-navy/70">Critères d’attribution</h3>
          <p className="mt-3 text-sm leading-relaxed text-fhj-ink/80">
            Chaque demande est étudiée individuellement selon la situation du foyer, les besoins éducatifs et les
            ressources disponibles de la fondation. Aucun seuil de revenu, montant, calendrier ou droit automatique n’est
            publié tant que les critères officiels n’ont pas été formalisés.
          </p>
        </div>
        <div className="mt-8">
          <ButtonLink href="/demander-de-laide">Présenter ma situation</ButtonLink>
        </div>
      </Section>

      <Section id={mentorat.id} className="bg-fhj-cream">
        <h2 className="font-display text-3xl font-semibold text-fhj-navy">{mentorat.title}</h2>
        <p className="mt-5 max-w-3xl text-base leading-relaxed text-fhj-ink/80">{mentorat.body}</p>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {mentorat.pillars?.map((p) => (
            <li key={p} className="rounded-xl border border-fhj-navy/10 bg-white px-4 py-3 text-sm text-fhj-ink">
              {p}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap gap-4">
          <ButtonLink href="/demander-de-laide">Demander de l’aide</ButtonLink>
          <ButtonLink href="/nous-rejoindre#benevole" variant="secondary">
            Devenir mentor
          </ButtonLink>
        </div>
      </Section>
    </>
  );
}
