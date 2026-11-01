import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { Section } from "@/components/site/section";
import { StatusBanner } from "@/components/site/status-banner";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Confidentialité",
  description: "Information sur le traitement des données personnelles.",
};

export default function ConfidentialitePage() {
  return (
    <>
      <PageHero title="Confidentialité" />
      <Section className="bg-fhj-cream">
        <div className="mx-auto max-w-3xl space-y-8 text-sm leading-relaxed text-fhj-ink/85">
          <StatusBanner>
            Document préparatoire. À adapter et valider juridiquement avant mise en ligne définitive. Les champs
            manquants sont signalés ci-dessous.
          </StatusBanner>

          <section>
            <h2 className="font-display text-xl font-semibold text-fhj-navy">Responsable du traitement</h2>
            <p className="mt-2">{siteConfig.legal.dataController || "À compléter — non publié."}</p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-fhj-navy">Finalités</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Traiter les demandes d’aide, de bénévolat, de partenariat et de contact.</li>
              <li>Gérer les dons lorsque le prestataire de paiement est activé (données de paiement traitées par le prestataire).</li>
              <li>Assurer le suivi administratif et la sécurité du site.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-fhj-navy">Bases juridiques</h2>
            <p className="mt-2">À préciser selon le cadre applicable (intérêt légitime, exécution de mesures précontractuelles, obligation légale, consentement le cas échéant).</p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-fhj-navy">Données collectées</h2>
            <p className="mt-2">
              Les formulaires demandent uniquement les informations nécessaires au premier contact. Nous ne demandons pas
              de numéro d’identité, de coordonnées bancaires ni de documents financiers dans le formulaire initial
              d’aide.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-fhj-navy">Destinataires et sous-traitants</h2>
            <p className="mt-2">
              Accès réservé aux personnes autorisées au sein de la fondation. Prestataires techniques possibles :
              hébergeur, base de données, envoi d’e-mails transactionnels, paiement (Stripe ou autre, si configuré). Liste
              nominative à compléter.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-fhj-navy">Durées de conservation</h2>
            <p className="mt-2">À définir selon les finalités et obligations légales — non encore formalisé.</p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-fhj-navy">Vos droits</h2>
            <p className="mt-2">
              Selon le cadre applicable : accès, rectification, effacement, limitation, opposition, etc. Contact pour
              exercer vos droits : {siteConfig.contact.email || "adresse e-mail à publier"}.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-fhj-navy">Transferts internationaux</h2>
            <p className="mt-2">À documenter si des sous-traitants situés hors Maurice traitent des données.</p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-fhj-navy">Cookies et mesure d’audience</h2>
            <p className="mt-2">
              Aucun outil publicitaire n’est activé par défaut. Aucune bannière de consentement n’est affichée tant
              qu’aucun traceur non essentiel n’est utiliséement utilisé.
            </p>
          </section>
        </div>
      </Section>
    </>
  );
}
