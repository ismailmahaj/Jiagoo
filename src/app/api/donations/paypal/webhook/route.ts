import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { parseEuroToCents, paypalConfigured, paypalEnv, verifyWebhookSignature } from "@/lib/paypal";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!paypalConfigured()) {
    return NextResponse.json({ error: "PayPal non configuré." }, { status: 503 });
  }

  const webhookId = process.env.PAYPAL_WEBHOOK_ID?.trim();
  if (!webhookId) {
    console.error("[paypal-webhook] PAYPAL_WEBHOOK_ID manquant");
    return NextResponse.json({ error: "Webhook non configuré." }, { status: 503 });
  }

  const raw = await req.text();
  let event: {
    id: string;
    event_type: string;
    resource?: Record<string, unknown>;
  };
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "JSON invalide." }, { status: 400 });
  }

  const transmissionId = req.headers.get("paypal-transmission-id") || "";
  const transmissionTime = req.headers.get("paypal-transmission-time") || "";
  const certUrl = req.headers.get("paypal-cert-url") || "";
  const authAlgo = req.headers.get("paypal-auth-algo") || "";
  const transmissionSig = req.headers.get("paypal-transmission-sig") || "";

  if (!transmissionId || !transmissionSig || !certUrl) {
    return NextResponse.json({ error: "En-têtes de signature manquants." }, { status: 401 });
  }

  try {
    const ok = await verifyWebhookSignature({
      authAlgo,
      certUrl,
      transmissionId,
      transmissionSig,
      transmissionTime,
      webhookId,
      webhookEvent: event,
    });
    if (!ok) {
      return NextResponse.json({ error: "Signature invalide." }, { status: 401 });
    }
  } catch (err) {
    console.error("[paypal-webhook] verify failed", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Vérification impossible." }, { status: 401 });
  }

  const env = paypalEnv() === "live" ? "LIVE" : "SANDBOX";

  const existing = await prisma.paypalWebhookEvent.findUnique({ where: { eventId: event.id } });
  if (existing?.processed) {
    return NextResponse.json({ ok: true, duplicate: true });
  }

  const row = await prisma.paypalWebhookEvent.upsert({
    where: { eventId: event.id },
    create: {
      environment: env,
      eventId: event.id,
      eventType: event.event_type,
      resourceId: typeof event.resource?.id === "string" ? event.resource.id : null,
      payload: event as object,
      processed: false,
    },
    update: {},
  });

  try {
    await processEvent(event.event_type, event.resource || {}, env);
    await prisma.paypalWebhookEvent.update({
      where: { id: row.id },
      data: { processed: true, processedAt: new Date(), processingError: null },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "erreur";
    await prisma.paypalWebhookEvent.update({
      where: { id: row.id },
      data: { processingError: msg },
    });
    console.error("[paypal-webhook] process", msg);
    return NextResponse.json({ error: "Traitement échoué." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

async function processEvent(
  type: string,
  resource: Record<string, unknown>,
  env: "SANDBOX" | "LIVE",
) {
  switch (type) {
    case "PAYMENT.CAPTURE.COMPLETED": {
      const captureId = typeof resource.id === "string" ? resource.id : null;
      if (!captureId) return;
      const amount = resource.amount as { value?: string; currency_code?: string } | undefined;
      const customId =
        (resource.custom_id as string | undefined) ||
        ((resource.supplementary_data as { related_ids?: { order_id?: string } } | undefined)?.related_ids
          ?.order_id as string | undefined);

      const donation =
        (await prisma.paypalDonation.findFirst({ where: { paypalCaptureId: captureId } })) ||
        (customId
          ? await prisma.paypalDonation.findFirst({
              where: { OR: [{ id: customId }, { paypalOrderId: customId }] },
            })
          : null);

      if (donation && donation.status !== "COMPLETED") {
        await prisma.paypalDonation.update({
          where: { id: donation.id },
          data: {
            status: "COMPLETED",
            paypalCaptureId: captureId,
            completedAt: new Date(),
            amountCents: amount?.value ? parseEuroToCents(amount.value) : donation.amountCents,
            currency: amount?.currency_code?.toUpperCase() || donation.currency,
          },
        });
      }
      break;
    }
    case "PAYMENT.CAPTURE.REFUNDED": {
      const captureId =
        typeof (resource as { id?: string }).id === "string"
          ? ((resource.links as { rel: string; href: string }[] | undefined)
              ?.find((l) => l.rel === "up")
              ?.href.split("/")
              .pop() ?? null)
          : null;
      if (captureId) {
        await prisma.paypalDonation.updateMany({
          where: { paypalCaptureId: captureId },
          data: { status: "REFUNDED" },
        });
      }
      break;
    }
    case "BILLING.SUBSCRIPTION.ACTIVATED":
    case "BILLING.SUBSCRIPTION.UPDATED": {
      const subId = typeof resource.id === "string" ? resource.id : null;
      if (!subId) return;
      const status = String(resource.status || "").toUpperCase();
      const mapped =
        status === "ACTIVE"
          ? "ACTIVE"
          : status === "SUSPENDED"
            ? "SUSPENDED"
            : status === "CANCELLED"
              ? "CANCELLED"
              : status === "EXPIRED"
                ? "EXPIRED"
                : status === "APPROVED"
                  ? "APPROVED"
                  : null;
      if (mapped) {
        await prisma.paypalSubscription.updateMany({
          where: { paypalSubscriptionId: subId },
          data: {
            status: mapped,
            activatedAt: mapped === "ACTIVE" ? new Date() : undefined,
            approvedAt: mapped === "APPROVED" || mapped === "ACTIVE" ? new Date() : undefined,
          },
        });
      }
      break;
    }
    case "BILLING.SUBSCRIPTION.CANCELLED":
    case "BILLING.SUBSCRIPTION.EXPIRED":
    case "BILLING.SUBSCRIPTION.SUSPENDED": {
      const subId = typeof resource.id === "string" ? resource.id : null;
      if (!subId) return;
      const st =
        type.endsWith("CANCELLED") ? "CANCELLED" : type.endsWith("EXPIRED") ? "EXPIRED" : "SUSPENDED";
      await prisma.paypalSubscription.updateMany({
        where: { paypalSubscriptionId: subId },
        data: { status: st, cancelledAt: st === "CANCELLED" ? new Date() : undefined },
      });
      break;
    }
    case "PAYMENT.SALE.COMPLETED": {
      const saleId = typeof resource.id === "string" ? resource.id : null;
      const billingAgreementId = resource.billing_agreement_id as string | undefined;
      if (!saleId || !billingAgreementId) return;

      const existingPay = await prisma.paypalSubscriptionPayment.findUnique({
        where: { paypalSaleId: saleId },
      });
      if (existingPay) return;

      const sub = await prisma.paypalSubscription.findFirst({
        where: { paypalSubscriptionId: billingAgreementId },
      });
      if (!sub) return;

      const amount = resource.amount as { total?: string; value?: string; currency?: string; currency_code?: string } | undefined;
      const value = amount?.total || amount?.value;
      const currency = (amount?.currency || amount?.currency_code || sub.currency).toUpperCase();
      const cents = value ? parseEuroToCents(value) : sub.amountCents;

      await prisma.paypalSubscriptionPayment.create({
        data: {
          subscriptionId: sub.id,
          environment: env,
          amountCents: cents,
          currency,
          status: "COMPLETED",
          paypalSaleId: saleId,
          paidAt: new Date(),
          rawPayload: resource as object,
        },
      });

      await prisma.paypalSubscription.update({
        where: { id: sub.id },
        data: {
          status: "ACTIVE",
          lastPaymentAt: new Date(),
          lastPaymentCents: cents,
          activatedAt: sub.activatedAt ?? new Date(),
        },
      });
      break;
    }
    default:
      break;
  }
}
