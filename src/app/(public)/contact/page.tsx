import type { Metadata } from "next";
import { ContactForm } from "@/components/forms/contact-form";
import { PageHero } from "@/components/site/page-hero";
import { Section } from "@/components/site/section";
import { siteConfig, verifiedSocialLinks } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contacter la Fondation Hassen Jiagoo.",
};

export default function ContactPage() {
  const social = verifiedSocialLinks();

  return (
    <>
      <PageHero title="Contact">
        Une question, une demande d’information ? Écrivez-nous via le formulaire ou les coordonnées ci-dessous.
      </PageHero>
      <Section className="bg-fhj-cream">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl font-semibold text-fhj-navy">Coordonnées</h2>
            <div className="mt-6 space-y-3 text-sm text-fhj-ink">
              <p>
                <span className="font-medium">E-mail :</span>{" "}
                <a href={`mailto:${siteConfig.contact.email}`} className="underline-offset-2 hover:underline">
                  {siteConfig.contact.email}
                </a>
              </p>
              <p>
                <span className="font-medium">Téléphone :</span>{" "}
                <a href={siteConfig.contact.phoneHref} className="underline-offset-2 hover:underline">
                  {siteConfig.contact.phoneDisplay}
                </a>
                <span className="mt-1 block text-fhj-muted">
                  Format international : {siteConfig.contact.phoneInternational}
                </span>
              </p>
              <div>
                <p className="font-medium">Siège (Belgique)</p>
                {siteConfig.contact.addressLines.map((l) => (
                  <p key={l}>{l}</p>
                ))}
              </div>
              <p className="text-fhj-muted">
                Zone d’action : {siteConfig.contact.actionArea}. L’organisme est une ASBL de droit belge ; il n’est pas
                présenté comme une fondation de droit mauricien.
              </p>
            </div>
            {social.length > 0 ? (
              <ul className="mt-8 flex flex-wrap gap-4 text-sm">
                {social.map((s) => (
                  <li key={s.href}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-fhj-navy underline-offset-2 hover:underline"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-8 text-sm text-fhj-muted">Aucun réseau social officiel n’est lié pour l’instant.</p>
            )}
            {!siteConfig.email.sendingConfigured && (
              <p className="mt-6 text-xs text-fhj-muted">{siteConfig.email.mailboxNote}</p>
            )}
          </div>
          <ContactForm />
        </div>
      </Section>
    </>
  );
}
