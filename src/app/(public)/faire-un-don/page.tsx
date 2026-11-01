import type { Metadata } from "next";
import Link from "next/link";
import { DonForm } from "@/components/don/don-form";
import { PageHero } from "@/components/site/page-hero";
import { Section } from "@/components/site/section";
import { StatusBanner } from "@/components/site/status-banner";
import { siteConfig } from "@/lib/site-config";
import prisma from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Faire un don",
  description: "Soutenez les programmes éducatifs de la Fondation Hassen Jiagoo.",
};

type Props = { searchParams: Promise<{ projet?: string }> };

export default async function FaireUnDonPage({ searchParams }: Props) {
  const { projet } = await searchParams;
  const stripeOk = siteConfig.donations.stripeConfigured;
  const reports = siteConfig.institutional.reports;

  const projects = stripeOk
    ? await prisma.project.findMany({
        where: { status: { in: ["EN_COURS", "FINANCE"] } },
        orderBy: { title: "asc" },
        select: { id: true, title: true },
      })
    : [];

  return (
    <>
      <PageHero title="Votre soutien aide à rendre l’éducation plus accessible.">
        Les dons contribuent aux programmes éducatifs de la fondation et à leur mise en œuvre. Nous n’affirmons pas que
        100&nbsp;% des dons vont directement aux bénéficiaires sans justification documentée.
      </PageHero>

      <Section className="bg-fhj-cream">
        <div className="mx-auto max-w-xl">
          {!stripeOk ? (
            <div className="space-y-4 rounded-2xl border border-fhj-navy/10 bg-white p-8 shadow-sm">
              <StatusBanner>
                <strong className="font-semibold">Collecte temporairement indisponible.</strong> Aucun compte de paiement
                n’est configuré pour cet environnement. La fondation activera le module dès qu’un prestataire compatible
                (compte bancaire, devises, pays d’enregistrement) sera validé. Aucune carte bancaire n’est collectée sur
                ce site.
              </StatusBanner>
              <p className="text-sm text-fhj-ink/75">
                Vous pouvez nous écrire via la{" "}
                <Link href="/contact" className="font-medium text-fhj-navy underline-offset-2 hover:underline">
                  page contact
                </Link>{" "}
                pour toute question sur le soutien financier.
              </p>
            </div>
          ) : projects.length === 0 ? (
            <StatusBanner>
              Le paiement est configuré, mais aucun projet ouvert n’est disponible pour recevoir un don. Contactez
              l’administration.
            </StatusBanner>
          ) : (
            <div className="space-y-4">
              {process.env.STRIPE_SECRET_KEY?.startsWith("sk_test") && (
                <StatusBanner>
                  <strong className="font-semibold">Mode test Stripe.</strong> Les paiements ne sont pas réels.
                </StatusBanner>
              )}
              {!siteConfig.donations.monthlyEnabled && (
                <p className="text-sm text-fhj-muted">
                  Les dons mensuels seront proposés uniquement lorsque le prestataire et la configuration le permettront.
                  Pour l’instant : don ponctuel.
                </p>
              )}
              <DonForm projects={projects} defaultProjectId={projet} />
            </div>
          )}
        </div>
      </Section>

      <Section className="bg-fhj-section">
        <h2 className="font-display text-2xl font-semibold text-fhj-navy">Transparence</h2>
        <p className="mt-3 max-w-2xl text-sm text-fhj-ink/75">
          Emplacements réservés aux rapports d’activité, rapports financiers et présentation de l’utilisation des
          ressources — uniquement des documents validés.
        </p>
        {reports.length === 0 ? (
          <div className="mt-6">
            <StatusBanner>Aucun rapport public n’est encore disponible.</StatusBanner>
          </div>
        ) : (
          <ul className="mt-6 space-y-2">
            {reports.map((r) => (
              <li key={r.href}>
                <a href={r.href} className="text-sm font-medium text-fhj-navy underline-offset-2 hover:underline">
                  {r.title}
                  {r.year ? ` (${r.year})` : ""}
                </a>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-8 max-w-2xl text-sm text-fhj-ink/70">
          Aucune déduction fiscale ni reçu fiscal n’est promis sans confirmation de l’éligibilité juridique de la
          fondation.
        </p>
      </Section>
    </>
  );
}
