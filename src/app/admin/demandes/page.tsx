import Link from "next/link";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminDemandesPage() {
  const [aid, volunteers, partners, contacts] = await Promise.all([
    prisma.aidRequest.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.volunteerApplication.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.partnershipInquiry.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
  ]);

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-fhj-navy">Demandes reçues</h1>
      <p className="mt-2 text-sm text-fhj-navy/65">Accès réservé aux administrateurs. Données personnelles — usage interne uniquement.</p>

      <Block title="Demandes d’aide" empty={aid.length === 0}>
        {aid.map((r) => (
          <li key={r.id} className="border-t border-fhj-navy/10 px-4 py-3 text-sm">
            <span className="font-medium">
              {r.contactFirstName} {r.contactLastName}
            </span>{" "}
            — {r.locality} — {r.createdAt.toLocaleString("fr-FR")}
            <div className="text-xs text-fhj-navy/60">
              {r.email || "—"} · {r.phone || "—"} · {r.aidTypes.join(", ")}
            </div>
          </li>
        ))}
      </Block>

      <Block title="Bénévoles" empty={volunteers.length === 0}>
        {volunteers.map((r) => (
          <li key={r.id} className="border-t border-fhj-navy/10 px-4 py-3 text-sm">
            <span className="font-medium">
              {r.firstName} {r.lastName}
            </span>{" "}
            — {r.email} — {r.createdAt.toLocaleString("fr-FR")}
          </li>
        ))}
      </Block>

      <Block title="Partenariats" empty={partners.length === 0}>
        {partners.map((r) => (
          <li key={r.id} className="border-t border-fhj-navy/10 px-4 py-3 text-sm">
            <span className="font-medium">{r.organization}</span> — {r.contactName} — {r.email}
          </li>
        ))}
      </Block>

      <Block title="Contact" empty={contacts.length === 0}>
        {contacts.map((r) => (
          <li key={r.id} className="border-t border-fhj-navy/10 px-4 py-3 text-sm">
            <span className="font-medium">{r.name}</span> — {r.email} — {r.createdAt.toLocaleString("fr-FR")}
          </li>
        ))}
      </Block>

      <p className="mt-8 text-sm">
        <Link href="/admin" className="text-fhj-navy underline-offset-2 hover:underline">
          ← Tableau de bord
        </Link>
      </p>
    </div>
  );
}

function Block({ title, empty, children }: { title: string; empty: boolean; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="font-display text-xl font-semibold text-fhj-navy">{title}</h2>
      <ul className="mt-4 overflow-hidden rounded-2xl border border-fhj-navy/10 bg-white shadow-sm">
        {empty ? <li className="px-4 py-6 text-sm text-fhj-navy/55">Aucune entrée.</li> : children}
      </ul>
    </section>
  );
}
