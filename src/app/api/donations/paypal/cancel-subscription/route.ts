import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { canManageFinance } from "@/lib/permissions";
import { cancelSubscription, getSubscription, paypalConfigured } from "@/lib/paypal";

const bodySchema = z.object({
  subscriptionId: z.string().min(1),
  token: z.string().optional(),
  reason: z.string().max(500).optional(),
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

  const sub = await prisma.paypalSubscription.findUnique({ where: { id: parsed.data.subscriptionId } });
  if (!sub || !sub.paypalSubscriptionId) {
    return NextResponse.json({ error: "Abonnement introuvable." }, { status: 404 });
  }

  const session = await auth();
  const isAdmin = canManageFinance(session?.user?.role);

  let authorized = isAdmin;
  if (!authorized && parsed.data.token && sub.cancelTokenHash) {
    const hash = createHash("sha256").update(parsed.data.token).digest("hex");
    const notExpired = !sub.cancelTokenExpiresAt || sub.cancelTokenExpiresAt > new Date();
    authorized = hash === sub.cancelTokenHash && notExpired;
  }

  if (!authorized) {
    return NextResponse.json(
      {
        error:
          "Accès non autorisé. Utilisez le lien sécurisé reçu après souscription, ou contactez la fondation. Un e-mail seul ne suffit pas.",
      },
      { status: 403 },
    );
  }

  if (sub.status === "CANCELLED") {
    return NextResponse.json({
      status: "CANCELLED",
      note: "Abonnement déjà résilié. Les versements antérieurs ne sont pas remboursés automatiquement.",
    });
  }

  try {
    await cancelSubscription(
      sub.paypalSubscriptionId,
      parsed.data.reason || "Résiliation demandée par le donateur ou l’administration",
    );
    const remote = await getSubscription(sub.paypalSubscriptionId);
    await prisma.paypalSubscription.update({
      where: { id: sub.id },
      data: {
        status: remote.status === "CANCELLED" ? "CANCELLED" : "CANCELLED",
        cancelledAt: new Date(),
        cancelTokenHash: null,
        cancelTokenExpiresAt: null,
      },
    });

    return NextResponse.json({
      status: "CANCELLED",
      note: "Les prochains prélèvements sont arrêtés. Les versements déjà encaissés ne sont pas remboursés automatiquement.",
    });
  } catch (err) {
    console.error("[donations] cancel-subscription", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Échec de la résiliation auprès de PayPal." }, { status: 502 });
  }
}
