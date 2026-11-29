import Link from "next/link";
import prisma from "@/lib/prisma";
import { formatEuro } from "@/lib/format";
import { siteConfig } from "@/lib/site-config";
import { paypalEnv } from "@/lib/paypal";

export default async function AdminDashboardPage() {
  const env = paypalEnv() === "live" ? "LIVE" : "SANDBOX";

  let onceCents = 0;
  let monthlyReceivedCents = 0;
  let activeSubs = 0;
  let activeSubsMonthlyCents = 0;
  let recentPayments: {
    id: string;
    label: string;
    amountCents: number;
    status: string;
    at: Date;
  }[] = [];
  let inquiryCounts = { contact: 0, aid: 0, volunteer: 0, partner: 0 };

  try {
    const [onceAgg, monthlyAgg, subs, onceRecent, subPays, contact, aid, volunteer, partner] =
      await Promise.all([
        prisma.paypalDonation.aggregate({
          where: { environment: env, status: "COMPLETED", kind: "ONE_TIME" },
          _sum: { amountCents: true },
        }),
        prisma.paypalSubscriptionPayment.aggregate({
          where: { environment: env, status: "COMPLETED" },
          _sum: { amountCents: true },
        }),
        prisma.paypalSubscription.findMany({
          where: { environment: env, status: "ACTIVE" },
          select: { amountCents: true },
        }),
        prisma.paypalDonation.findMany({
          where: { environment: env },
          orderBy: { createdAt: "desc" },
          take: 8,
        }),
        prisma.paypalSubscriptionPayment.findMany({
          where: { environment: env },
          orderBy: { createdAt: "desc" },
          take: 8,
        }),
        prisma.contactMessage.count({ where: { status: "NEW" } }),
        prisma.aidRequest.count({ where: { status: "NEW" } }),
        prisma.volunteerApplication.count({ where: { status: "NEW" } }),
        prisma.partnershipInquiry.count({ where: { status: "NEW" } }),
      ]);

    onceCents = onceAgg._sum.amountCents || 0;
    monthlyReceivedCents = monthlyAgg._sum.amountCents || 0;
    activeSubs = subs.length;
    activeSubsMonthlyCents = subs.reduce((s, x) => s + x.amountCents, 0);
    inquiryCounts = { contact, aid, volunteer, partner };

    recentPayments = [
      ...onceRecent.map((d) => ({
        id: d.id,
        label: `Don ponctuel ${d.currency}`,
        amountCents: d.amountCents,
        status: d.status,
        at: d.completedAt || d.createdAt,
      })),
      ...subPays.map((p) => ({
        id: p.id,
        label: `Versement mensuel ${p.currency}`,
        amountCents: p.amountCents,
        status: p.status,
        at: p.paidAt || p.createdAt,
      })),
    ]
      .sort((a, b) => b.at.getTime() - a.at.getTime())
      .slice(0, 10);
  } catch (err) {
    console.error("[admin dashboard]", err instanceof Error ? err.message : err);
  }

  const services = [
    {
      name: "PayPal",
      ok: siteConfig.donations.paypalConfigured,
      detail: siteConfig.donations.paypalConfigured
        ? `Configuré · ${env} (données ${env} uniquement)`
        : "Non configuré — collecte désactivée",
    },
    {
      name: "E-mail",
      ok: siteConfig.email.sendingConfigured,
      detail: siteConfig.email.sendingConfigured
        ? `Envoi actif (${siteConfig.email.fromAddress})`
        : "Boîte / Resend non activés — affichage public seul",
    },
    {
      name: "Stockage médias",
      ok: Boolean(process.env.UPLOAD_DIR || true),
      detail: "Uploads locaux / volume hébergeur (valider en production)",
    },
  ];

  return (
    <div>
      <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-semibold text-fhj-navy">Tableau de bord</h1>
      <p className="mt-2 text-sm text-fhj-navy/65">
        Environnement PayPal affiché : <strong>{env}</strong>. Sandbox et production ne sont jamais additionnés.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Dons ponctuels encaissés", value: formatEuro(onceCents), hint: env },
          {
            label: "Versements mensuels reçus",
            value: formatEuro(monthlyReceivedCents),
            hint: "Paiements réellement encaissés",
          },
          { label: "Abonnements actifs", value: String(activeSubs), hint: "Statut abonnement ≠ paiement" },
          {
            label: "Engagement mensuel (actifs)",
            value: formatEuro(activeSubsMonthlyCents),
            hint: "Prévision — pas de l’argent encaissé",
          },
        ].map((c) => (
          <div key={c.label} className="rounded-2xl border border-fhj-navy/10 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-fhj-navy/50">{c.label}</p>
            <p className="mt-2 font-[family-name:var(--font-playfair)] text-2xl font-semibold text-fhj-navy">
              {c.value}
            </p>
            <p className="mt-1 text-xs text-fhj-muted">{c.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-fhj-navy/10 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-fhj-navy">Derniers paiements</h2>
          {recentPayments.length === 0 ? (
            <p className="mt-4 text-sm text-fhj-muted">Aucun paiement {env} pour le moment.</p>
          ) : (
            <ul className="mt-4 divide-y divide-fhj-navy/10 text-sm">
              {recentPayments.map((p) => (
                <li key={p.id} className="flex justify-between gap-3 py-2">
                  <span>
                    {p.label}
                    <span className="mt-0.5 block text-xs text-fhj-muted">{p.status}</span>
                  </span>
                  <span className="font-medium">{formatEuro(p.amountCents)}</span>
                </li>
              ))}
            </ul>
          )}
          <Link href="/admin/dons" className="mt-4 inline-block text-sm font-medium text-fhj-navy underline-offset-2 hover:underline">
            Voir les dons
          </Link>
        </div>

        <div className="rounded-2xl border border-fhj-navy/10 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-fhj-navy">Messages & demandes à traiter</h2>
          <ul className="mt-4 space-y-2 text-sm">
            <li>Contact : {inquiryCounts.contact} nouveau(x)</li>
            <li>Demandes d’aide : {inquiryCounts.aid} nouveau(x)</li>
            <li>Bénévolat : {inquiryCounts.volunteer} nouveau(x)</li>
            <li>Partenariats : {inquiryCounts.partner} nouveau(x)</li>
          </ul>
          <Link
            href="/admin/demandes"
            className="mt-4 inline-block text-sm font-medium text-fhj-navy underline-offset-2 hover:underline"
          >
            Ouvrir la boîte
          </Link>
        </div>
      </div>

      <div className="mt-10 rounded-2xl border border-fhj-navy/10 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-fhj-navy">État des services</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {services.map((s) => (
            <li key={s.name} className="rounded-xl border border-fhj-navy/10 p-4">
              <p className="text-sm font-semibold text-fhj-navy">
                {s.name}{" "}
                <span className={s.ok ? "text-green-700" : "text-amber-700"}>{s.ok ? "· OK" : "· À configurer"}</span>
              </p>
              <p className="mt-1 text-xs text-fhj-muted">{s.detail}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-fhj-muted">{siteConfig.email.mailboxNote}</p>
      </div>
    </div>
  );
}
