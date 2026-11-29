import Link from "next/link";
import { PageHero } from "@/components/site/page-hero";
import { Section } from "@/components/site/section";
import prisma from "@/lib/prisma";

type Props = { searchParams: Promise<{ donationId?: string; subscriptionId?: string }> };

export default async function DonAnnulePage({ searchParams }: Props) {
  const { donationId, subscriptionId } = await searchParams;

  if (donationId) {
    await prisma.paypalDonation.updateMany({
      where: { id: donationId, status: "PENDING" },
      data: { status: "CANCELLED" },
    });
  }
  if (subscriptionId) {
    await prisma.paypalSubscription.updateMany({
      where: { id: subscriptionId, status: "APPROVAL_PENDING" },
      data: { status: "CANCELLED", cancelledAt: new Date() },
    });
  }

  return (
    <>
      <PageHero title="Paiement annulé" />
      <Section className="bg-fhj-cream">
        <p className="mx-auto max-w-lg text-sm text-fhj-ink/80">
          Vous avez annulé le paiement. Aucun montant n’a été encaissé. Vous pouvez réessayer quand vous le souhaitez.
        </p>
        <p className="mx-auto mt-6 max-w-lg text-sm">
          <Link href="/faire-un-don" className="font-medium text-fhj-navy underline-offset-2 hover:underline">
            Retour à la page de don
          </Link>
        </p>
      </Section>
    </>
  );
}
