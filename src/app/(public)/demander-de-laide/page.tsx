import type { Metadata } from "next";
import { AidRequestForm } from "@/components/forms/aid-request-form";
import { PageHero } from "@/components/site/page-hero";
import { Section } from "@/components/site/section";

export const metadata: Metadata = {
  title: "Demander de l’aide",
  description: "Présentez votre situation pour un soutien scolaire, une aide éducative ou un mentorat.",
  robots: { index: true, follow: true },
};

export default function DemanderAidePage() {
  return (
    <>
      <PageHero title="Demander de l’aide">
        Vous recherchez un soutien scolaire ou une aide pour poursuivre un parcours éducatif ? Présentez-nous votre
        situation. Notre équipe étudiera votre demande et pourra vous contacter pour mieux comprendre vos besoins.
      </PageHero>
      <Section className="bg-fhj-cream">
        <div className="mx-auto max-w-2xl">
          <AidRequestForm />
        </div>
      </Section>
    </>
  );
}
