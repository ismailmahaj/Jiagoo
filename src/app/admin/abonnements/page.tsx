import { redirect } from "next/navigation";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { formatEuro } from "@/lib/format";
import { canManageFinance } from "@/lib/permissions";
import { paypalEnv } from "@/lib/paypal";
import { AdminCancelSubButton } from "@/components/admin/admin-cancel-sub-button";

export default async function AdminAbonnementsPage() {
  const session = await auth();
  if (!canManageFinance(session?.user?.role)) {
    redirect("/admin");
  }

  const env = paypalEnv() === "live" ? "LIVE" : "SANDBOX";
  const subs = await prisma.paypalSubscription.findMany({
    where: { environment: env },
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { payments: { orderBy: { createdAt: "desc" }, take: 3 } },
  });

  return (
    <div>
      <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-semibold text-fhj-navy">Abonnements</h1>
      <p className="mt-2 text-sm text-fhj-navy/65">
        Environnement : {env}. Un abonnement actif n’implique pas un versement déjà reçu.
      </p>

      <div className="mt-8 overflow-x-auto rounded-2xl border border-fhj-navy/10 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-fhj-navy/10 bg-fhj-section text-xs uppercase tracking-wide text-fhj-navy/60">
            <tr>
              <th className="px-4 py-3">Créé</th>
              <th className="px-4 py-3">Montant / mois</th>
              <th className="px-4 py-3">Statut abo</th>
              <th className="px-4 py-3">Dernier versement</th>
              <th className="px-4 py-3">PayPal</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {subs.map((s) => (
              <tr key={s.id} className="border-b border-fhj-navy/5">
                <td className="px-4 py-3">{s.createdAt.toLocaleString("fr-BE")}</td>
                <td className="px-4 py-3 font-medium">{formatEuro(s.amountCents)}</td>
                <td className="px-4 py-3">{s.status}</td>
                <td className="px-4 py-3 text-xs">
                  {s.lastPaymentAt
                    ? `${s.lastPaymentAt.toLocaleDateString("fr-BE")} · ${formatEuro(s.lastPaymentCents || 0)}`
                    : "Aucun versement enregistré"}
                </td>
                <td className="px-4 py-3 font-mono text-xs">{s.paypalSubscriptionId || "—"}</td>
                <td className="px-4 py-3">
                  {s.status !== "CANCELLED" && s.paypalSubscriptionId ? (
                    <AdminCancelSubButton subscriptionId={s.id} />
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
            {subs.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-fhj-muted">
                  Aucun abonnement.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
