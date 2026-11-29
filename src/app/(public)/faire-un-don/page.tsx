import type { Metadata } from "next";
import Link from "next/link";
import { PaypalDonForm } from "@/components/don/paypal-don-form";
import { PageHero } from "@/components/site/page-hero";
import { Section } from "@/components/site/section";
import { EditPageButton } from "@/components/admin/edit-page-button";
import { donationsAvailable, siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Faire un don",
  description:
    "L’éducation ouvre des chemins. Soutenez les actions éducatives de la Fondation Hassen Jiagoo à l’île Maurice.",
};

export default function FaireUnDonPage() {
  const paypalOk = siteConfig.donations.paypalConfigured;
  const available = donationsAvailable();
  const reports = siteConfig.institutional.reports;

  return (
    <>
      <EditPageButton slug="faire-un-don" />
      <PageHero title="L’éducation ouvre des chemins. Votre don aide à les rendre accessibles.">
        La Fondation Hassen Jiagoo accompagne des jeunes en situation de précarité à l’île Maurice grâce au soutien
        scolaire et à l’accompagnement éducatif. Votre soutien contribue à poursuivre ces actions dans la durée.
      </PageHero>

      <Section className="bg-fhj-cream">
        <div className="mx-auto max-w-xl">
          {!available ? (
            <div className="space-y-4 rounded-2xl border border-fhj-navy/10 bg-white p-8 shadow-sm">
              <p className="text-sm leading-relaxed text-fhj-ink/85">
                <strong className="font-semibold">Collecte temporairement indisponible.</strong> Aucun compte de paiement
                (PayPal) n’est configuré pour cet environnement. La fondation activera la collecte dès que le compte
                bénéficiaire et les tests nécessaires seront validés. Aucune carte bancaire n’est collectée sur ce site.
              </p>
              <p className="text-sm text-fhj-ink/75">
                Vous pouvez nous écrire via la{" "}
                <Link href="/contact" className="font-medium text-fhj-navy underline-offset-2 hover:underline">
                  page contact
                </Link>
                .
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
            <div className="rounded-2xl border border-fhj-navy/10 bg-white p-8 text-sm text-fhj-ink/80 shadow-sm">
              Un prestataire de paiement alternatif est détecté, mais le parcours public privilégie désormais PayPal.
              Configurez <code className="text-xs">PAYPAL_CLIENT_ID</code> et{" "}
              <code className="text-xs">PAYPAL_CLIENT_SECRET</code> pour activer les dons.
            </div>
          )}
        </div>
      </Section>

      <Section className="bg-fhj-section">
        <h2 className="font-display text-2xl font-semibold text-fhj-navy">Transparence</h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-fhj-ink/80">
          Nous n’affirmons pas que 100&nbsp;% des dons vont directement aux bénéficiaires sans justification
          documentée. Aucun avantage fiscal n’est promis ici. Les frais du prestataire de paiement peuvent s’appliquer.
        </p>
        {reports.length > 0 ? (
          <ul className="mt-6 space-y-2 text-sm">
            {reports.map((r) => (
              <li key={r.href}>
                <a href={r.href} className="font-medium text-fhj-navy underline-offset-2 hover:underline">
                  {r.title}
                  {r.year ? ` (${r.year})` : ""}
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-fhj-muted">Aucun rapport public n’est encore disponible.</p>
        )}
        <p className="mt-8 text-sm">
          <Link href="/livres" className="font-medium text-fhj-navy underline-offset-2 hover:underline">
            Soutenir autrement via la boutique
          </Link>
        </p>
      </Section>
    </>
  );
}
