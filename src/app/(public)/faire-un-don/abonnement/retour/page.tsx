import Link from "next/link";
import { redirect } from "next/navigation";
import { PageHero } from "@/components/site/page-hero";
import { Section } from "@/components/site/section";
import prisma from "@/lib/prisma";
import { formatCentsEur } from "@/lib/money";
import { getSubscription, paypalConfigured } from "@/lib/paypal";

type Props = {
  searchParams: Promise<{ subscriptionId?: string; token?: string; subscription_id?: string }>;
};

export default async function AbonnementRetourPage({ searchParams }: Props) {
  const sp = await searchParams;
  const subscriptionId = sp.subscriptionId;
  const cancelToken = sp.token;
  const paypalSubId = sp.subscription_id;

  if (!subscriptionId) redirect("/faire-un-don");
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

  const sub = await prisma.paypalSubscription.findUnique({ where: { id: subscriptionId } });
  if (!sub) redirect("/faire-un-don");

  let status = sub.status;
  let error: string | null = null;

  const remoteId = sub.paypalSubscriptionId || paypalSubId;
  if (remoteId) {
    try {
      const remote = await getSubscription(remoteId);
      const mapped =
        remote.status === "ACTIVE"
          ? "ACTIVE"
          : remote.status === "APPROVED"
            ? "APPROVED"
            : remote.status === "SUSPENDED"
              ? "SUSPENDED"
              : remote.status === "CANCELLED"
                ? "CANCELLED"
                : remote.status === "EXPIRED"
                  ? "EXPIRED"
                  : "APPROVAL_PENDING";

      const payerName = [remote.subscriber?.name?.given_name, remote.subscriber?.name?.surname]
        .filter(Boolean)
        .join(" ");

      await prisma.paypalSubscription.update({
        where: { id: sub.id },
        data: {
          paypalSubscriptionId: remote.id,
          status: mapped,
          payerEmail: remote.subscriber?.email_address || sub.payerEmail,
          payerName: payerName || sub.payerName,
          approvedAt: mapped === "APPROVED" || mapped === "ACTIVE" ? new Date() : sub.approvedAt,
          activatedAt: mapped === "ACTIVE" ? new Date() : sub.activatedAt,
        },
      });
      status = mapped;
    } catch {
      error = "Impossible de vérifier l’abonnement auprès de PayPal.";
    }
  } else {
    error = "Référence d’abonnement manquante.";
  }

  const manageUrl = cancelToken
    ? `/faire-un-don/abonnement/gerer?subscriptionId=${encodeURIComponent(subscriptionId)}&token=${encodeURIComponent(cancelToken)}`
    : null;

  return (
    <>
      <PageHero
        title={
          status === "ACTIVE" || status === "APPROVED"
            ? "Abonnement enregistré"
            : "Abonnement en attente"
        }
      />
      <Section className="bg-fhj-cream">
        <div className="mx-auto max-w-lg space-y-4 text-sm text-fhj-ink/85">
          <p>
            Montant prévu : <strong>{formatCentsEur(sub.amountCents)}</strong> / mois.
          </p>
          <p>
            Statut actuel : <strong>{status}</strong>. Un abonnement actif ne signifie pas qu’un versement a déjà été
            encaissé — les paiements apparaissent après prélèvement réussi.
          </p>
          {error && <p className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-950">{error}</p>}
          {manageUrl && (
            <p>
              <Link href={manageUrl} className="font-medium text-fhj-navy underline-offset-2 hover:underline">
                Gérer ou arrêter mon don mensuel
              </Link>
            </p>
          )}
          <p className="text-xs text-fhj-muted">
            Vous pouvez aussi gérer l’abonnement depuis votre compte PayPal. L’arrêt des futurs prélèvements ne rembourse
            pas automatiquement les versements antérieurs.
          </p>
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
