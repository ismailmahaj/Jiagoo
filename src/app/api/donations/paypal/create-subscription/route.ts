import { NextResponse } from "next/server";
import { createHash, randomBytes } from "crypto";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { eurosToCents } from "@/lib/money";
import {
  createBillingPlan,
  createSubscription,
  ensureDonationProduct,
  paypalConfigured,
  paypalEnv,
} from "@/lib/paypal";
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

  if (!siteConfig.donations.monthlyEnabled) {
    return NextResponse.json({ error: "Les dons mensuels sont désactivés." }, { status: 503 });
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
    return NextResponse.json({ error: "Montant minimum : 1,00 € / mois." }, { status: 400 });
  }

  const suggested = siteConfig.donations.suggestedMonthly.map((e) => e * 100);
  const isSuggested = suggested.includes(amountCents);
  if (!isSuggested && !siteConfig.donations.monthlyCustomEnabled) {
    return NextResponse.json(
      {
        error:
          "Le montant libre mensuel n’est pas encore activé. Choisissez 5 €, 10 € ou 20 € / mois, ou un don ponctuel.",
        code: "MONTHLY_CUSTOM_DISABLED",
      },
      { status: 400 },
    );
  }

  const currency = (parsed.data.currency || siteConfig.donations.currencyLabel || "EUR").toUpperCase();
  if (currency !== "EUR") {
    return NextResponse.json({ error: "Devise non prise en charge." }, { status: 400 });
  }

  const env = paypalEnv() === "live" ? "LIVE" : "SANDBOX";

  try {
    let plan = await prisma.paypalPlan.findUnique({
      where: {
        environment_amountCents_currency: { environment: env, amountCents, currency },
      },
    });

    if (!plan || !plan.active) {
      const productId = await ensureDonationProduct();
      const paypalPlanId = await createBillingPlan({ productId, amountCents, currency });
      plan = await prisma.paypalPlan.upsert({
        where: {
          environment_amountCents_currency: { environment: env, amountCents, currency },
        },
        create: {
          environment: env,
          amountCents,
          currency,
          paypalProductId: productId,
          paypalPlanId,
          active: true,
        },
        update: {
          paypalProductId: productId,
          paypalPlanId,
          active: true,
        },
      });
    }

    const cancelToken = randomBytes(32).toString("hex");
    const cancelTokenHash = createHash("sha256").update(cancelToken).digest("hex");

    const local = await prisma.paypalSubscription.create({
      data: {
        environment: env,
        status: "APPROVAL_PENDING",
        amountCents,
        currency,
        planId: plan.id,
        paypalPlanId: plan.paypalPlanId,
        cancelTokenHash,
        cancelTokenExpiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      },
    });

    const base = siteConfig.url;
    const sub = await createSubscription({
      planId: plan.paypalPlanId,
      customId: local.id,
      returnUrl: `${base}/faire-un-don/abonnement/retour?subscriptionId=${local.id}&token=${cancelToken}`,
      cancelUrl: `${base}/faire-un-don/annule?subscriptionId=${local.id}`,
    });

    await prisma.paypalSubscription.update({
      where: { id: local.id },
      data: { paypalSubscriptionId: sub.id },
    });

    if (!sub.approveUrl) {
      return NextResponse.json({ error: "URL d’approbation manquante." }, { status: 502 });
    }

    return NextResponse.json({
      subscriptionId: local.id,
      paypalSubscriptionId: sub.id,
      approveUrl: sub.approveUrl,
      amountCents,
      message: `Vous autorisez un don de ${(amountCents / 100).toFixed(2)} € chaque mois. Vous pouvez arrêter les prochains prélèvements à tout moment.`,
    });
  } catch (err) {
    console.error("[donations] create-subscription", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Impossible de créer l’abonnement PayPal." }, { status: 502 });
  }
}
