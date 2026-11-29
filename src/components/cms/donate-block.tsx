import { PaypalDonForm } from "@/components/don/paypal-don-form";
import { getSetting } from "@/lib/cms";
import { siteConfig } from "@/lib/site-config";

export async function DonateBlock({
  title,
  intro,
  showOnce,
  showMonthly,
}: {
  title: string;
  intro: string;
  showOnce: boolean;
  showMonthly: boolean;
}) {
  const amounts = await getSetting("donations.amounts", {
    once: [...siteConfig.donations.suggestedOnce],
    monthly: [...siteConfig.donations.suggestedMonthly],
    monthlyCustomEnabled: siteConfig.donations.monthlyCustomEnabled,
  });

  return (
    <div className="bg-fhj-cream px-4 py-14 md:px-6">
      <div className="mx-auto max-w-xl">
        <h2 className="mb-2 font-display text-2xl font-semibold text-fhj-navy">{title}</h2>
        {intro && <p className="mb-6 text-sm text-fhj-ink/80">{intro}</p>}
        {siteConfig.donations.paypalConfigured ? (
          <PaypalDonForm
            suggestedOnce={showOnce ? amounts.once : amounts.once}
            suggestedMonthly={amounts.monthly}
            monthlyEnabled={showMonthly && siteConfig.donations.monthlyEnabled}
            monthlyCustomEnabled={amounts.monthlyCustomEnabled}
            currencyLabel={siteConfig.donations.currencyLabel}
            sandbox={siteConfig.donations.paypalMode === "sandbox"}
          />
        ) : (
          <p className="rounded-xl border border-fhj-navy/10 bg-white p-6 text-sm text-fhj-ink/80">
            La collecte PayPal n’est pas encore configurée sur cet environnement.
          </p>
        )}
      </div>
    </div>
  );
}
