import Link from "next/link";
import { redirect } from "next/navigation";
import { PageHero } from "@/components/site/page-hero";
import { Section } from "@/components/site/section";
import prisma from "@/lib/prisma";
import { formatCentsEur } from "@/lib/money";
import { captureOrder, getOrder, parseEuroToCents, paypalConfigured } from "@/lib/paypal";

type Props = { searchParams: Promise<{ donationId?: string; token?: string }> };

export default async function DonRetourPage({ searchParams }: Props) {
  const { donationId, token: orderToken } = await searchParams;

  if (!donationId) {
    redirect("/faire-un-don");
  }

  if (!paypalConfigured()) {
    return (
      <>
        <PageHero title="Confirmation impossible" />
        <Section className="bg-fhj-cream">
          <p className="text-sm">PayPal n’est pas configuré.</p>
        </Section>
      </>
    );
  }

  const donation = await prisma.paypalDonation.findUnique({ where: { id: donationId } });
  if (!donation) {
    redirect("/faire-un-don");
  }

  let status = donation.status;
  let error: string | null = null;

  if (donation.status !== "COMPLETED") {
    const orderId = donation.paypalOrderId || orderToken;
    if (!orderId) {
      error = "Référence de commande manquante. Le retour navigateur seul ne confirme pas un paiement.";
    } else {
      try {
        const remote = await getOrder(orderId);
        const remoteAmount = remote.purchase_units?.[0]?.amount;
        if (
          remoteAmount &&
          (parseEuroToCents(remoteAmount.value) !== donation.amountCents ||
            remoteAmount.currency_code.toUpperCase() !== donation.currency)
        ) {
          error = "Incohérence de montant détectée.";
          await prisma.paypalDonation.update({ where: { id: donation.id }, data: { status: "FAILED" } });
          status = "FAILED";
        } else if (remote.status === "COMPLETED" || remote.status === "APPROVED") {
          const captured = await captureOrder(orderId);
          const capture = captured.purchase_units?.[0]?.payments?.captures?.[0];
          if (capture?.status === "COMPLETED" || captured.status === "COMPLETED") {
            const feeStr = capture?.seller_receivable_breakdown?.paypal_fee?.value;
            const netStr = capture?.seller_receivable_breakdown?.net_amount?.value;
            const updated = await prisma.paypalDonation.update({
              where: { id: donation.id },
              data: {
                status: "COMPLETED",
                paypalCaptureId: capture?.id,
                paypalPayerId: captured.payer?.payer_id,
                payerEmail: captured.payer?.email_address,
                feeCents: feeStr ? parseEuroToCents(feeStr) : null,
                netCents: netStr ? parseEuroToCents(netStr) : null,
                rawCapture: captured as object,
                completedAt: new Date(),
              },
            });
            status = updated.status;
          } else {
            error = "Le paiement n’a pas pu être confirmé auprès de PayPal.";
            status = "FAILED";
          }
        } else if (remote.status === "CREATED" || remote.status === "SAVED") {
          status = "PENDING";
          error = "Paiement encore en attente auprès de PayPal.";
        } else {
          status = "FAILED";
          error = `Statut PayPal : ${remote.status}`;
        }
      } catch {
        error = "Impossible de vérifier le paiement auprès de PayPal. Réessayez plus tard ou contactez-nous.";
      }
    }
  }

  const fresh = await prisma.paypalDonation.findUnique({ where: { id: donationId } });
  status = fresh?.status || status;

  return (
    <>
      <PageHero
        title={
          status === "COMPLETED"
            ? "Don reçu"
            : status === "PENDING"
              ? "Paiement en attente"
              : "Paiement non confirmé"
        }
      />
      <Section className="bg-fhj-cream">
        <div className="mx-auto max-w-lg space-y-4 text-sm text-fhj-ink/85">
          {status === "COMPLETED" && fresh && (
            <p>
              Merci. Votre don de <strong>{formatCentsEur(fresh.amountCents)}</strong> a été confirmé auprès de PayPal.
            </p>
          )}
          {error && <p className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-950">{error}</p>}
          <p>
            <Link href="/" className="font-medium text-fhj-navy underline-offset-2 hover:underline">
              Retour à l’accueil
            </Link>
          </p>
        </div>
      </Section>
    </>
  );
}
