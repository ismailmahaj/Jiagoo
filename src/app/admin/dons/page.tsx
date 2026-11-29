import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { formatEuro } from "@/lib/format";
import { canManageFinance } from "@/lib/permissions";
import { paypalEnv } from "@/lib/paypal";

type Props = { searchParams: Promise<{ status?: string }> };

export default async function AdminDonsPage({ searchParams }: Props) {
  const session = await auth();
  if (!canManageFinance(session?.user?.role)) {
    redirect("/admin");
  }

  const sp = await searchParams;
  const env = paypalEnv() === "live" ? "LIVE" : "SANDBOX";
  const status = sp.status;

  const donations = await prisma.paypalDonation.findMany({
    where: {
      environment: env,
      ...(status
        ? { status: status as "COMPLETED" | "PENDING" | "FAILED" | "CANCELLED" | "REFUNDED" | "APPROVED" }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-semibold text-fhj-navy">Dons PayPal</h1>
          <p className="mt-2 text-sm text-fhj-navy/65">Environnement : {env}</p>
        </div>
        <a
          href="/api/admin/dons/export"
          className="rounded-md border border-fhj-navy/20 px-4 py-2 text-sm font-medium text-fhj-navy"
        >
          Exporter CSV
        </a>
      </div>

      <div className="mt-6 flex flex-wrap gap-2 text-sm">
        {["", "COMPLETED", "PENDING", "FAILED", "CANCELLED", "REFUNDED"].map((s) => (
          <Link
            key={s || "all"}
            href={s ? `/admin/dons?status=${s}` : "/admin/dons"}
            className={`rounded-md px-3 py-1.5 ${
              status === s || (!status && !s) ? "bg-fhj-navy text-white" : "border border-fhj-navy/15 bg-white"
            }`}
          >
            {s || "Tous"}
          </Link>
        ))}
      </div>

      <div className="mt-8 overflow-x-auto rounded-2xl border border-fhj-navy/10 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-fhj-navy/10 bg-fhj-section text-xs uppercase tracking-wide text-fhj-navy/60">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Montant</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3">PayPal</th>
              <th className="px-4 py-3">Frais / net</th>
            </tr>
          </thead>
          <tbody>
            {donations.map((d) => (
              <tr key={d.id} className="border-b border-fhj-navy/5">
                <td className="px-4 py-3">{(d.completedAt || d.createdAt).toLocaleString("fr-BE")}</td>
                <td className="px-4 py-3 font-medium">{formatEuro(d.amountCents)}</td>
                <td className="px-4 py-3">{d.status}</td>
                <td className="px-4 py-3 font-mono text-xs">{d.paypalCaptureId || d.paypalOrderId || "—"}</td>
                <td className="px-4 py-3 text-xs">
                  {d.feeCents != null || d.netCents != null
                    ? `frais ${d.feeCents != null ? formatEuro(d.feeCents) : "—"} / net ${
                        d.netCents != null ? formatEuro(d.netCents) : "—"
                      }`
                    : "—"}
                </td>
              </tr>
            ))}
            {donations.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-fhj-muted">
                  Aucun don dans cet environnement.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
