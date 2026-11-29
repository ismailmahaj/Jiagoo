import type { Metadata } from "next";
import Link from "next/link";
import { PaypalDonForm } from "@/components/don/paypal-don-form";
import { PageHero } from "@/components/site/page-hero";
import { Section } from "@/components/site/section";
import { CmsPageView } from "@/components/cms/cms-page-view";
import { donationsAvailable, siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Faire un don",
  description:
    "L’éducation ouvre des chemins. Soutenez les actions éducatives de la Fondation Hassen Jiagoo à l’île Maurice.",
};

function FallbackDon() {
  const paypalOk = siteConfig.donations.paypalConfigured;
  const available = donationsAvailable();
  const reports = siteConfig.institutional.reports;

  return (
    <>
      <PageHero title="L’éducation ouvre des chemins. Votre don aide à les rendre accessibles.">
        La Fondation Hassen Jiagoo accompagne des jeunes en situation de précarité à l’île Maurice grâce au soutien
        scolaire et à l’accompagnement éducatif. Votre soutien contribue à poursuivre ces actions dans la durée.
      </PageHero>
      <Section className="bg-fhj-cream">
        <div className="mx-auto max-w-xl">
          {!available ? (
            <div className="space-y-4 rounded-2xl border border-fhj-navy/10 bg-white p-8 shadow-sm">
              <p className="text-sm leading-relaxed text-fhj-ink/85">
                <strong className="font-semibold">Collecte temporairement indisponible.</strong> Aucun compte PayPal n’est
                configuré pour cet environnement.
              </p>
              <p className="text-sm">
                <Link href="/contact" className="font-medium text-fhj-navy underline-offset-2 hover:underline">
                  Page contact
                </Link>
              </p>
            </div>
          ) : paypalOk ? (
            <PaypalDonForm
              suggestedOnce={[...siteConfig.donations.suggestedOnce]}
              suggestedMonthly={[...siteConfig.donations.suggestedMonthly]}
              monthlyEnabled={siteConfig.donations.monthlyEnabled}
              monthlyCustomEnabled={siteConfig.donations.monthlyCustomEnabled}
              currencyLabel={siteConfig.donations.currencyLabel}
              sandbox={siteConfig.donations.paypalMode === "sandbox"}
            />
          ) : (
            <p className="text-sm">Configurez PayPal pour activer les dons.</p>
          )}
        </div>
      </Section>
      <Section className="bg-fhj-section">
        <h2 className="font-display text-2xl font-semibold text-fhj-navy">Transparence</h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-fhj-ink/80">
          Nous n’affirmons pas que 100&nbsp;% des dons vont directement aux bénéficiaires sans justification documentée.
        </p>
        {reports.length === 0 && <p className="mt-4 text-sm text-fhj-muted">Aucun rapport public n’est encore disponible.</p>}
      </Section>
    </>
  );
}

export default function FaireUnDonPage() {
  return <CmsPageView slug="faire-un-don" fallback={<FallbackDon />} />;
}
