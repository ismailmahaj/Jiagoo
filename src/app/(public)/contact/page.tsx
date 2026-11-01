import type { Metadata } from "next";
import { ContactForm } from "@/components/forms/contact-form";
import { PageHero } from "@/components/site/page-hero";
import { Section } from "@/components/site/section";
import { StatusBanner } from "@/components/site/status-banner";
import { hasVerifiedContact, siteConfig, verifiedSocialLinks } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contacter la Fondation Hassen Jiagoo.",
};

export default function ContactPage() {
  const social = verifiedSocialLinks();

  return (
    <>
      <PageHero title="Contact">
        Une question, une demande d’information ? Écrivez-nous. Les coordonnées affichées ci-dessous ne le sont que
        lorsqu’elles ont été validées.
      </PageHero>
      <Section className="bg-fhj-cream">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl font-semibold text-fhj-navy">Coordonnées</h2>
            {hasVerifiedContact() ? (
              <div className="mt-6 space-y-3 text-sm text-fhj-ink">
                {siteConfig.contact.email && (
                  <p>
                    <span className="font-medium">E-mail :</span>{" "}
                    <a href={`mailto:${siteConfig.contact.email}`} className="underline-offset-2 hover:underline">
                      {siteConfig.contact.email}
                    </a>
                  </p>
                )}
                {siteConfig.contact.phone && (
                  <p>
                    <span className="font-medium">Téléphone :</span> {siteConfig.contact.phone}
                  </p>
                )}
                {siteConfig.contact.addressLines.length > 0 && (
                  <div>
                    <p className="font-medium">Adresse</p>
                    {siteConfig.contact.addressLines.map((l) => (
                      <p key={l}>{l}</p>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-6">
                <StatusBanner>
                  Aucune coordonnée officielle n’est publiée pour le moment. Utilisez le formulaire ci-contre : votre
                  message sera enregistré côté serveur dès que la base de données est disponible.
                </StatusBanner>
              </div>
            )}
            {social.length > 0 ? (
              <ul className="mt-8 flex flex-wrap gap-4 text-sm">
                {social.map((s) => (
                  <li key={s.href}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className="font-medium text-fhj-navy underline-offset-2 hover:underline">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-8 text-sm text-fhj-muted">Aucun réseau social officiel n’est lié pour l’instant.</p>
            )}
            <p className="mt-6 text-sm text-fhj-muted">Aucune carte interactive n’est intégrée tant qu’une adresse confirmée n’est pas fournie.</p>
          </div>
          <ContactForm />
        </div>
      </Section>
    </>
  );
}
