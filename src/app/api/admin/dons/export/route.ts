import { NextResponse } from "next/server";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { canManageFinance } from "@/lib/permissions";
import { csvSafeCell } from "@/lib/money";
import { paypalEnv } from "@/lib/paypal";

export async function GET() {
  const session = await auth();
  if (!canManageFinance(session?.user?.role)) {
    return NextResponse.json({ error: "Interdit" }, { status: 403 });
  }

  const env = paypalEnv() === "live" ? "LIVE" : "SANDBOX";
  const donations = await prisma.paypalDonation.findMany({
    where: { environment: env },
    orderBy: { createdAt: "desc" },
    take: 5000,
  });

  const header = [
    "id",
    "kind",
    "status",
    "amount_cents",
    "currency",
    "paypal_order",
    "paypal_capture",
    "fee_cents",
    "net_cents",
    "completed_at",
  ];
  const lines = [
    header.join(","),
    ...donations.map((d) =>
      [
        d.id,
        d.kind,
        d.status,
        d.amountCents,
        d.currency,
        d.paypalOrderId || "",
        d.paypalCaptureId || "",
        d.feeCents ?? "",
        d.netCents ?? "",
        d.completedAt?.toISOString() || "",
      ]
        .map(csvSafeCell)
        .join(","),
    ),
  ];

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="dons-${env.toLowerCase()}.csv"`,
    },
  });
}
