import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { Section } from "@/components/site/section";
import { StatusBanner } from "@/components/site/status-banner";
import {
  accompanimentSteps,
  imageCredits,
  missionSummary,
  programs,
  siteConfigTagline,
} from "@/lib/home-exports";

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative isolate min-h-[min(92vh,820px)] overflow-hidden bg-fhj-navy text-fhj-cream">
        <Image
          src={imageCredits.hero.src}
          alt={imageCredits.hero.alt}
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-fhj-navy via-fhj-navy/85 to-fhj-navy/40" aria-hidden />
        <div className="relative mx-auto flex max-w-7xl flex-col justify-end px-4 pb-16 pt-28 md:px-6 md:pb-24 md:pt-36">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fhj-gold-light">Éducation & solidarité à Maurice</p>
          <h1 className="mt-4 max-w-3xl font-display text-3xl font-semibold leading-[1.15] tracking-tight md:text-5xl lg:text-[3.25rem]">
            {siteConfigTagline}
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-fhj-cream/85 md:text-lg">{missionSummary}</p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <ButtonLink href="/faire-un-don" variant="gold" className="!px-8">
              Faire un don
            </ButtonLink>
            <ButtonLink href="/demander-de-laide" variant="ghost" className="!border-fhj-cream/40 !text-fhj-cream hover:!bg-fhj-cream/10">
              Demander de l’aide
            </ButtonLink>
          </div>
          <p className="mt-6">
            <Link href="/nous-rejoindre#benevole" className="text-sm font-medium text-fhj-gold-light underline-offset-4 hover:underline">
              Devenir bénévole
            </Link>
          </p>
        </div>
      </section>

      {/* Conviction */}
      <Section className="bg-fhj-cream">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-fhj-navy md:text-4xl">
              Chaque jeune mérite de pouvoir construire son avenir.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-fhj-ink/80 md:text-lg">
              Nous agissons pour rendre l’accompagnement éducatif plus accessible, dans le respect des familles et de la
              dignité de chaque parcours.
            </p>
            <Link
              href="/notre-fondation"
              className="mt-8 inline-flex text-sm font-semibold text-fhj-navy underline decoration-fhj-gold/60 underline-offset-4 hover:decoration-fhj-gold"
            >
              Découvrir notre fondation
            </Link>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-fhj-navy/10">
            <Image src={imageCredits.conviction.src} alt={imageCredits.conviction.alt} fill className="object-cover" sizes="(max-width:1024px) 100vw, 50vw" />
          </div>
        </div>
      </Section>

      {/* Trois façons d’agir */}
      <Section className="bg-fhj-section">
        <h2 className="font-display text-3xl font-semibold text-fhj-navy md:text-4xl">Trois façons d’agir</h2>
        <p className="mt-3 max-w-2xl text-fhj-ink/75">Nos programmes se renforcent mutuellement pour accompagner les jeunes dans la durée.</p>
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {programs.map((p) => (
            <article key={p.id} className="rounded-2xl border border-fhj-navy/10 bg-white p-7 shadow-sm">
              <h3 className="font-display text-xl font-semibold text-fhj-navy">{p.shortTitle}</h3>
              <p className="mt-3 text-sm leading-relaxed text-fhj-ink/75">{p.short}</p>
              <Link href={`/nos-actions#${p.id}`} className="mt-6 inline-block text-sm font-semibold text-fhj-navy underline-offset-4 hover:underline">
                En savoir plus
              </Link>
            </article>
          ))}
        </div>
      </Section>

      {/* Impact — qualitative only until validated figures */}
      <Section className="bg-fhj-cream">
        <h2 className="font-display text-3xl font-semibold text-fhj-navy md:text-4xl">Un accompagnement à chaque étape</h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-fhj-ink/80">
          De la consolidation des apprentissages au mentorat, nous privilégions l’écoute, le suivi régulier et une aide
          adaptée aux besoins réels des jeunes et de leurs familles.
        </p>
        <div className="mt-8">
          <StatusBanner>
            Les indicateurs chiffrés (jeunes accompagnés, bénévoles engagés, aides attribuées) seront publiés ici dès
            qu’ils auront été validés par la fondation. Aucun compteur fictif n’est affiché.
          </StatusBanner>
        </div>
      </Section>

      {/* Parcours */}
      <Section className="bg-fhj-navy text-fhj-cream">
        <h2 className="font-display text-3xl font-semibold md:text-4xl">Parcours d’accompagnement</h2>
        <p className="mt-3 max-w-2xl text-fhj-cream/75">
          Une demande ne vaut pas acceptation automatique. Chaque situation est étudiée selon les besoins et les
          ressources disponibles.
        </p>
        <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {accompanimentSteps.map((step, i) => (
            <li key={step} className="rounded-2xl border border-white/15 bg-white/5 p-6">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-fhj-gold-light">Étape {i + 1}</span>
              <p className="mt-3 text-sm leading-relaxed text-fhj-cream/90">{step}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* Engagement */}
      <Section className="bg-fhj-cream">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-3xl font-semibold text-fhj-navy md:text-4xl">Engagement et transparence</h2>
          <p className="mt-5 text-base leading-relaxed text-fhj-ink/80">
            Nous attachons de l’importance au suivi des parcours, au respect des familles et à une utilisation responsable
            des ressources qui nous sont confiées. Les documents institutionnels seront publiés dès qu’ils seront
            disponibles et validés.
          </p>
        </div>
      </Section>

      {/* CTA final */}
      <Section className="bg-fhj-section">
        <div className="rounded-3xl border border-fhj-navy/10 bg-fhj-navy px-8 py-14 text-center text-fhj-cream md:px-16">
          <h2 className="font-display text-3xl font-semibold md:text-4xl">Ensemble, ouvrons de nouvelles perspectives.</h2>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <ButtonLink href="/faire-un-don" variant="gold">
              Faire un don
            </ButtonLink>
            <ButtonLink href="/nous-rejoindre" variant="ghost" className="!border-fhj-cream/40 !text-fhj-cream hover:!bg-fhj-cream/10">
              Nous rejoindre
            </ButtonLink>
          </div>
        </div>
      </Section>
    </>
  );
}
