import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { captureOrder, getOrder, parseEuroToCents, paypalConfigured } from "@/lib/paypal";

const bodySchema = z.object({
  donationId: z.string().min(1),
  orderId: z.string().min(1).optional(),
});

export async function POST(req: Request) {
  if (!paypalConfigured()) {
    return NextResponse.json({ error: "PayPal non configuré." }, { status: 503 });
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

  const donation = await prisma.paypalDonation.findUnique({ where: { id: parsed.data.donationId } });
  if (!donation) {
    return NextResponse.json({ error: "Don introuvable." }, { status: 404 });
  }

  if (donation.status === "COMPLETED") {
    return NextResponse.json({
      status: "COMPLETED",
      donationId: donation.id,
      amountCents: donation.amountCents,
      currency: donation.currency,
      alreadyCaptured: true,
    });
  }

  const orderId = parsed.data.orderId || donation.paypalOrderId;
  if (!orderId) {
    return NextResponse.json({ error: "Commande PayPal manquante." }, { status: 400 });
  }

  try {
    const remote = await getOrder(orderId);
    const remoteAmount = remote.purchase_units?.[0]?.amount;
    if (remoteAmount) {
      const remoteCents = parseEuroToCents(remoteAmount.value);
      if (remoteCents !== donation.amountCents || remoteAmount.currency_code.toUpperCase() !== donation.currency) {
        await prisma.paypalDonation.update({
          where: { id: donation.id },
          data: { status: "FAILED" },
        });
        return NextResponse.json({ error: "Montant ou devise incohérents." }, { status: 400 });
      }
    }

    const captured = await captureOrder(orderId);
    const capture = captured.purchase_units?.[0]?.payments?.captures?.[0];
    const captureStatus = capture?.status || captured.status;

    if (captureStatus !== "COMPLETED") {
      await prisma.paypalDonation.update({
        where: { id: donation.id },
        data: { status: "FAILED", rawCapture: captured as object },
      });
      return NextResponse.json({ error: "Paiement non complété.", status: captureStatus }, { status: 402 });
    }

    const feeStr = capture?.seller_receivable_breakdown?.paypal_fee?.value;
    const netStr = capture?.seller_receivable_breakdown?.net_amount?.value;
    const payerName = [captured.payer?.name?.given_name, captured.payer?.name?.surname].filter(Boolean).join(" ");

    const updated = await prisma.paypalDonation.update({
      where: { id: donation.id },
      data: {
        status: "COMPLETED",
        paypalOrderId: orderId,
        paypalCaptureId: capture?.id,
        paypalPayerId: captured.payer?.payer_id,
        payerEmail: captured.payer?.email_address,
        payerName: payerName || null,
        feeCents: feeStr ? parseEuroToCents(feeStr) : null,
        netCents: netStr ? parseEuroToCents(netStr) : null,
        rawCapture: captured as object,
        completedAt: new Date(),
      },
    });

    return NextResponse.json({
      status: "COMPLETED",
      donationId: updated.id,
      amountCents: updated.amountCents,
      currency: updated.currency,
      feeCents: updated.feeCents,
      netCents: updated.netCents,
    });
  } catch (err) {
    console.error("[donations] capture", err instanceof Error ? err.message : err);
    await prisma.paypalDonation.update({
      where: { id: donation.id },
      data: { status: "FAILED" },
    });
    return NextResponse.json({ error: "Échec de la confirmation PayPal." }, { status: 502 });
  }
}
