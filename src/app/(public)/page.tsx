import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { Section } from "@/components/site/section";
import { EditPageButton } from "@/components/admin/edit-page-button";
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
      <EditPageButton slug="accueil" />
      <section className="relative isolate min-h-[min(88vh,780px)] overflow-hidden bg-fhj-navy">
        <Image
          src={imageCredits.hero.src}
          alt={imageCredits.hero.alt}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-fhj-navy/78" aria-hidden />
        <div className="relative">
          <div className="mx-auto flex min-h-[min(88vh,780px)] max-w-7xl flex-col justify-end px-4 pb-16 pt-28 md:px-6 md:pb-24 md:pt-32">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fhj-gold">
              Éducation & solidarité à Maurice
            </p>
            <div className="accent-line mt-5" aria-hidden />
            <h1 className="mt-5 max-w-3xl font-display text-3xl font-semibold leading-[1.12] tracking-tight text-fhj-cream md:text-5xl lg:text-[3.15rem]">
              {siteConfigTagline}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-fhj-cream/88 md:text-lg">{missionSummary}</p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <ButtonLink href="/faire-un-don" variant="onDark">
                Faire un don
              </ButtonLink>
              <ButtonLink href="/demander-de-laide" variant="onDarkSecondary">
                Demander de l’aide
              </ButtonLink>
            </div>
            <p className="mt-6">
              <Link
                href="/nous-rejoindre#benevole"
                className="text-sm font-medium text-fhj-gold underline decoration-fhj-gold/50 underline-offset-4 hover:decoration-fhj-gold"
              >
                Devenir bénévole
              </Link>
            </p>
          </div>
        </div>
      </section>

      <Section className="bg-fhj-cream">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <div className="accent-line" aria-hidden />
            <h2 className="mt-5 font-display text-3xl font-semibold tracking-tight text-fhj-navy md:text-4xl">
              Chaque jeune mérite de pouvoir construire son avenir.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-fhj-ink/80 md:text-lg">
              Nous agissons pour rendre l’accompagnement éducatif plus accessible, dans le respect des familles et de la
              dignité de chaque parcours.
            </p>
            <Link
              href="/notre-fondation"
              className="mt-8 inline-flex text-sm font-semibold text-fhj-navy underline decoration-fhj-gold/70 underline-offset-4 hover:decoration-fhj-gold"
            >
              Découvrir notre fondation
            </Link>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-fhj-navy/10">
            <Image
              src={imageCredits.conviction.src}
              alt={imageCredits.conviction.alt}
              fill
              className="object-cover"
              sizes="(max-width:1024px) 100vw, 50vw"
            />
          </div>
        </div>
      </Section>

      <Section className="bg-fhj-section">
        <div className="accent-line" aria-hidden />
        <h2 className="mt-5 font-display text-3xl font-semibold text-fhj-navy md:text-4xl">Trois façons d’agir</h2>
        <p className="mt-3 max-w-2xl text-fhj-ink/75">
          Nos programmes se renforcent mutuellement pour accompagner les jeunes dans la durée.
        </p>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {programs.map((p) => (
            <article
              key={p.id}
              className="rounded-lg border border-fhj-navy/10 bg-fhj-white p-7 shadow-[0_1px_2px_rgba(10,31,61,0.05)]"
            >
              <span className="mb-4 block h-1 w-10 bg-fhj-gold" aria-hidden />
              <h3 className="font-display text-xl font-semibold text-fhj-navy">{p.shortTitle}</h3>
              <p className="mt-3 text-sm leading-relaxed text-fhj-ink/75">{p.short}</p>
              <Link
                href={`/nos-actions#${p.id}`}
                className="mt-6 inline-block text-sm font-semibold text-fhj-navy underline-offset-4 hover:underline"
              >
                En savoir plus
              </Link>
            </article>
          ))}
        </div>
      </Section>

      <Section className="bg-fhj-cream">
        <div className="accent-line" aria-hidden />
        <h2 className="mt-5 font-display text-3xl font-semibold text-fhj-navy md:text-4xl">
          Un accompagnement à chaque étape
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-fhj-ink/80">
          De la consolidation des apprentissages au mentorat, nous privilégions l’écoute, le suivi régulier et une aide
          adaptée aux besoins réels des jeunes et de leurs familles.
        </p>
        <p className="mt-8 max-w-2xl text-sm text-fhj-muted">
          Les indicateurs chiffrés seront publiés dès qu’ils auront été validés. Aucun compteur fictif n’est affiché.
        </p>
      </Section>

      <Section className="bg-fhj-section">
        <div className="accent-line" aria-hidden />
        <h2 className="mt-5 font-display text-3xl font-semibold text-fhj-navy md:text-4xl">
          Parcours d’accompagnement
        </h2>
        <p className="mt-3 max-w-2xl text-fhj-ink/75">
          Une demande ne vaut pas acceptation automatique. Chaque situation est étudiée selon les besoins et les
          ressources disponibles.
        </p>
        <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {accompanimentSteps.map((step, i) => (
            <li
              key={step}
              className="rounded-lg border border-fhj-navy/10 bg-fhj-white p-6 shadow-[0_1px_2px_rgba(10,31,61,0.05)]"
            >
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-fhj-muted">Étape {i + 1}</span>
              <span className="mt-3 block h-px w-8 bg-fhj-gold" aria-hidden />
              <p className="mt-3 text-sm leading-relaxed text-fhj-ink/85">{step}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section className="bg-fhj-cream">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mx-auto accent-line" aria-hidden />
          <h2 className="mt-5 font-display text-3xl font-semibold text-fhj-navy md:text-4xl">
            Engagement et transparence
          </h2>
          <p className="mt-5 text-base leading-relaxed text-fhj-ink/80">
            Nous attachons de l’importance au suivi des parcours, au respect des familles et à une utilisation
            responsable des ressources qui nous sont confiées. Les documents institutionnels seront publiés dès qu’ils
            seront disponibles et validés.
          </p>
        </div>
      </Section>

      <Section className="bg-fhj-section">
        <div className="overflow-hidden rounded-lg bg-fhj-navy text-center text-fhj-cream">
          <div className="px-8 py-14 md:px-16">
            <div className="mx-auto accent-line" aria-hidden />
            <h2 className="mt-5 font-display text-3xl font-semibold md:text-4xl">
              Ensemble, ouvrons de nouvelles perspectives.
            </h2>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <ButtonLink href="/faire-un-don" variant="onDark">
                Faire un don
              </ButtonLink>
              <ButtonLink href="/nous-rejoindre" variant="onDarkSecondary">
                Nous rejoindre
              </ButtonLink>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
