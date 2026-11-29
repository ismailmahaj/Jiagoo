import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { eurosToCents } from "@/lib/money";
import { createDonationOrder, paypalConfigured, paypalEnv } from "@/lib/paypal";
import { siteConfig } from "@/lib/site-config";

const bodySchema = z.object({
  amountEuros: z.union([z.number(), z.string()]),
  currency: z.string().optional(),
});

export async function POST(req: Request) {
  if (!paypalConfigured()) {
    return NextResponse.json(
      { error: "La collecte PayPal n’est pas configurée sur cet environnement." },
      { status: 503 },
    );
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Corps invalide." }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Données invalides." }, { status: 400 });
  }

  const amountCents = eurosToCents(parsed.data.amountEuros);
  if (amountCents == null || amountCents < 100) {
    return NextResponse.json({ error: "Montant minimum : 1,00 €." }, { status: 400 });
  }
  if (amountCents > 50_000_00) {
    return NextResponse.json({ error: "Montant trop élevé." }, { status: 400 });
  }

  const currency = (parsed.data.currency || siteConfig.donations.currencyLabel || "EUR").toUpperCase();
  if (currency !== "EUR") {
    return NextResponse.json({ error: "Devise non prise en charge." }, { status: 400 });
  }

  const env = paypalEnv() === "live" ? "LIVE" : "SANDBOX";
  const donation = await prisma.paypalDonation.create({
    data: {
      kind: "ONE_TIME",
      environment: env,
      amountCents,
      currency,
      status: "PENDING",
    },
  });

  const base = siteConfig.url;
  try {
    const order = await createDonationOrder({
      amountCents,
      currency,
      customId: donation.id,
      returnUrl: `${base}/faire-un-don/retour?donationId=${donation.id}`,
      cancelUrl: `${base}/faire-un-don/annule?donationId=${donation.id}`,
    });

    await prisma.paypalDonation.update({
      where: { id: donation.id },
      data: { paypalOrderId: order.id },
    });

    if (!order.approveUrl) {
      return NextResponse.json({ error: "URL d’approbation PayPal manquante." }, { status: 502 });
    }

    return NextResponse.json({
      donationId: donation.id,
      orderId: order.id,
      approveUrl: order.approveUrl,
    });
  } catch (err) {
    await prisma.paypalDonation.update({
      where: { id: donation.id },
      data: { status: "FAILED" },
    });
    console.error("[donations] create-order", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Impossible de créer le paiement PayPal." }, { status: 502 });
  }
}
