import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { Section } from "@/components/site/section";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Confidentialité",
  description: "Information sur le traitement des données personnelles — Fondation Hassen Jiagoo ASBL.",
};

export default function ConfidentialitePage() {
  return (
    <>
      <PageHero title="Confidentialité" />
      <Section className="bg-fhj-cream">
        <div className="mx-auto max-w-3xl space-y-8 text-sm leading-relaxed text-fhj-ink/85">
          <p className="text-fhj-muted">
            Information fournie par {siteConfig.legal.entityName} (BCE {siteConfig.legal.registrationNumber}). Ce texte
            décrit les pratiques actuelles du site ; une validation juridique complémentaire reste recommandée.
          </p>

          <section>
            <h2 className="font-display text-xl font-semibold text-fhj-navy">Responsable du traitement</h2>
            <p className="mt-2">{siteConfig.legal.dataController}</p>
            <p className="mt-1">
              {siteConfig.contact.addressLines.join(", ")} —{" "}
              <a href={`mailto:${siteConfig.contact.email}`} className="underline-offset-2 hover:underline">
                {siteConfig.contact.email}
              </a>
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-fhj-navy">Finalités</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Traiter les demandes d’aide, de bénévolat, de partenariat et de contact.</li>
              <li>
                Gérer les dons et abonnements lorsque PayPal (ou un autre prestataire) est activé — les données de
                paiement sont traitées par le prestataire.
              </li>
              <li>Assurer le suivi administratif, la sécurité du site et la conformité des commandes boutique.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-fhj-navy">Bases juridiques</h2>
            <p className="mt-2">
              Intérêt légitime et mesures précontractuelles pour les demandes ; exécution contractuelle pour les
              commandes ; obligations légales comptables pour les dons encaissés ; consentement lorsque requis (ex.
              communications non nécessaires).
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-fhj-navy">Données collectées</h2>
            <p className="mt-2">
              Les formulaires demandent les informations nécessaires au premier contact. Nous ne demandons pas de numéro
              d’identité, de coordonnées bancaires ni de documents financiers dans le formulaire initial d’aide.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-fhj-navy">Destinataires et sous-traitants</h2>
            <p className="mt-2">
              Accès réservé aux personnes autorisées au sein de l’ASBL. Prestataires techniques possibles : Railway
              (hébergement), PostgreSQL, Resend ou fournisseur e-mail (si activé), PayPal / Stripe (paiement, si
              configuré).
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-fhj-navy">Durées de conservation</h2>
            <p className="mt-2">
              Messages et demandes : durée nécessaire au traitement puis archivage limité. Données de paiement et
              facturation : selon obligations comptables belges applicables. Comptes utilisateurs : jusqu’à demande de
              suppression, sous réserve des obligations légales.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-fhj-navy">Vos droits</h2>
            <p className="mt-2">
              Selon le RGPD : accès, rectification, effacement, limitation, opposition, portabilité le cas échéant.
              Contact :{" "}
              <a href={`mailto:${siteConfig.contact.email}`} className="underline-offset-2 hover:underline">
                {siteConfig.contact.email}
              </a>
              . Vous pouvez également saisir l’autorité de contrôle belge (APD).
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-fhj-navy">Transferts internationaux</h2>
            <p className="mt-2">
              Des sous-traitants situés hors Belgique / EEE peuvent traiter des données (hébergement, paiement). Des
              garanties appropriées (clauses contractuelles types, etc.) doivent être en place chez ces prestataires.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-fhj-navy">Cookies et mesure d’audience</h2>
            <p className="mt-2">
              Aucun outil publicitaire n’est activé par défaut. Aucune bannière de consentement n’est affichée tant
              qu’aucun traceur non essentiel n’est réellement utilisé. La session d’administration utilise un cookie
              technique nécessaire.
            </p>
          </section>
        </div>
      </Section>
    </>
  );
}
