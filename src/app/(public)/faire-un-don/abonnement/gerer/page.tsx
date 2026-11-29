import Link from "next/link";
import { redirect } from "next/navigation";
import { CancelSubscriptionForm } from "@/components/don/cancel-subscription-form";
import { PageHero } from "@/components/site/page-hero";
import { Section } from "@/components/site/section";
import prisma from "@/lib/prisma";
import { formatCentsEur } from "@/lib/money";
import { createHash } from "crypto";

type Props = { searchParams: Promise<{ subscriptionId?: string; token?: string }> };

export default async function GererAbonnementPage({ searchParams }: Props) {
  const { subscriptionId, token } = await searchParams;
  if (!subscriptionId || !token) redirect("/faire-un-don");

  const sub = await prisma.paypalSubscription.findUnique({ where: { id: subscriptionId } });
  if (!sub?.cancelTokenHash) {
    return (
      <>
        <PageHero title="Lien invalide ou expiré" />
        <Section className="bg-fhj-cream">
          <p className="text-sm text-fhj-ink/80">
            Ce lien de gestion n’est plus valide. Gérez l’abonnement depuis votre compte PayPal, ou contactez la
            fondation. Un e-mail saisi seul ne donne pas accès à un abonnement.
          </p>
          <p className="mt-4 text-sm">
            <a
              href="https://www.paypal.com/myaccount/autopay/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-fhj-navy underline-offset-2 hover:underline"
            >
              Gérer les paiements automatiques PayPal
            </a>
          </p>
        </Section>
      </>
    );
  }

  const hash = createHash("sha256").update(token).digest("hex");
  const valid =
    hash === sub.cancelTokenHash && (!sub.cancelTokenExpiresAt || sub.cancelTokenExpiresAt > new Date());

  if (!valid) {
    return (
      <>
        <PageHero title="Lien invalide ou expiré" />
        <Section className="bg-fhj-cream">
          <p className="text-sm">Utilisez le lien reçu après souscription, ou votre compte PayPal.</p>
        </Section>
      </>
    );
  }

  return (
    <>
      <PageHero title="Gérer mon don mensuel" />
      <Section className="bg-fhj-cream">
        <div className="mx-auto max-w-lg space-y-4 text-sm">
          <p>
            Montant : <strong>{formatCentsEur(sub.amountCents)}</strong> / mois — statut{" "}
            <strong>{sub.status}</strong>
          </p>
          <p className="text-fhj-muted">
            Arrêter les prochains prélèvements ne rembourse pas automatiquement les versements déjà reçus.
          </p>
          {sub.status === "CANCELLED" ? (
            <p>Cet abonnement est déjà résilié.</p>
          ) : (
            <CancelSubscriptionForm subscriptionId={sub.id} token={token} />
          )}
          <p>
            <a
              href="https://www.paypal.com/myaccount/autopay/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-fhj-navy underline-offset-2 hover:underline"
            >
              Instructions PayPal (paiements automatiques)
            </a>
          </p>
          <p>
            <Link href="/contact" className="underline-offset-2 hover:underline">
              Contacter la fondation
            </Link>
          </p>
        </div>
      </Section>
    </>
  );
}
