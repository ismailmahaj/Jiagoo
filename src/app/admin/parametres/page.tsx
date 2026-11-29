import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { canManageSystem, canEditContent } from "@/lib/permissions";
import { siteConfig } from "@/lib/site-config";
import { getSetting } from "@/lib/cms";

export default async function AdminParametresPage() {
  const session = await auth();
  if (!canEditContent(session?.user?.role) && !canManageSystem(session?.user?.role)) {
    redirect("/admin");
  }

  const emailStatus = await getSetting("email.status", {
    publicAddress: siteConfig.email.publicAddress,
    sendingConfigured: siteConfig.email.sendingConfigured,
    fromAddress: siteConfig.email.fromAddress,
    mailboxCreated: false,
    dnsPending: ["MX", "SPF", "DKIM", "DMARC"],
    note: siteConfig.email.mailboxNote,
  });

  return (
    <div className="max-w-3xl space-y-10">
      <div>
        <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-semibold text-fhj-navy">
          Coordonnées & configuration
        </h1>
        <p className="mt-2 text-sm text-fhj-navy/65">
          Les valeurs publiques ci-dessous viennent de la configuration déployée. Modifier durablement via variables
          d’environnement ou import CMS.
        </p>
      </div>

      <section className="rounded-2xl border border-fhj-navy/10 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-fhj-navy">Identité</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div>
            <dt className="text-fhj-muted">Nom public</dt>
            <dd>{siteConfig.name}</dd>
          </div>
          <div>
            <dt className="text-fhj-muted">ASBL / BCE</dt>
            <dd>
              {siteConfig.legal.legalForm} · {siteConfig.legal.registrationNumber}
            </dd>
          </div>
          <div>
            <dt className="text-fhj-muted">Siège</dt>
            <dd>{siteConfig.contact.addressLines.join(", ")}</dd>
          </div>
          <div>
            <dt className="text-fhj-muted">Zone d’action</dt>
            <dd>{siteConfig.contact.actionArea}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-2xl border border-fhj-navy/10 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-fhj-navy">Contact public</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div>
            <dt className="text-fhj-muted">E-mail affiché</dt>
            <dd>{siteConfig.contact.email}</dd>
          </div>
          <div>
            <dt className="text-fhj-muted">Téléphone</dt>
            <dd>
              {siteConfig.contact.phoneDisplay} ({siteConfig.contact.phoneInternational})
            </dd>
          </div>
        </dl>
      </section>

      <section className="rounded-2xl border border-fhj-navy/10 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-fhj-navy">Messagerie</h2>
        <p className="mt-3 text-sm text-fhj-ink/80">{emailStatus.note}</p>
        <ul className="mt-4 space-y-1 text-sm">
          <li>
            Adresse publique : <strong>{emailStatus.publicAddress}</strong>
          </li>
          <li>
            Envoi transactionnel :{" "}
            <strong>{emailStatus.sendingConfigured ? "configuré" : "non activé"}</strong>
            {emailStatus.fromAddress ? ` (${emailStatus.fromAddress})` : ""}
          </li>
          <li>
            Boîte créée chez le fournisseur :{" "}
            <strong>{emailStatus.mailboxCreated ? "oui" : "à faire hors code"}</strong>
          </li>
          <li>
            DNS à obtenir du fournisseur (ne pas inventer) : {(emailStatus.dnsPending || []).join(", ")}
          </li>
        </ul>
        <p className="mt-4 text-xs text-fhj-muted">
          L’e-mail public peut être affiché ; l’utiliser comme expéditeur uniquement après activation et vérification
          (SPF/DKIM/DMARC fournis par le prestataire).
        </p>
      </section>

      <section className="rounded-2xl border border-fhj-navy/10 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-fhj-navy">PayPal</h2>
        <ul className="mt-4 space-y-1 text-sm">
          <li>Configuré : {siteConfig.donations.paypalConfigured ? "oui" : "non"}</li>
          <li>Mode : {siteConfig.donations.paypalMode}</li>
          <li>Mensuel : {siteConfig.donations.monthlyEnabled ? "activé" : "désactivé"}</li>
          <li>
            Montant libre mensuel :{" "}
            {siteConfig.donations.monthlyCustomEnabled ? "activé" : "désactivé (honnête)"}
          </li>
        </ul>
        <p className="mt-4 text-xs text-fhj-muted">
          Ne jamais activer la collecte live tant que le compte bénéficiaire et les tests sandbox ne sont pas validés.
          Les secrets restent dans les variables d’environnement.
        </p>
      </section>

      <section className="rounded-2xl border border-fhj-navy/10 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-fhj-navy">Langues</h2>
        <p className="mt-3 text-sm">
          Activée : {siteConfig.localesAvailable.join(", ")}. Préparées (non publiées vides) :{" "}
          {siteConfig.localesPrepared.join(", ")}.
        </p>
      </section>
    </div>
  );
}
