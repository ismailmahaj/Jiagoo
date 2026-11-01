import type { Metadata } from "next";
import { PartnerForm } from "@/components/forms/partner-form";
import { VolunteerForm } from "@/components/forms/volunteer-form";
import { PageHero } from "@/components/site/page-hero";
import { Section } from "@/components/site/section";
import { StatusBanner } from "@/components/site/status-banner";

export const metadata: Metadata = {
  title: "Nous rejoindre",
  description: "Devenir bénévole ou partenaire de la Fondation Hassen Jiagoo.",
};

export default function NousRejoindrePage() {
  return (
    <>
      <PageHero title="Nous rejoindre">
        Engagez-vous à nos côtés, en tant que bénévole ou partenaire, pour soutenir l’accès à l’éducation.
      </PageHero>

      <Section id="benevole" className="bg-fhj-cream">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-semibold text-fhj-navy">Devenir bénévole</h2>
            <p className="mt-4 text-sm leading-relaxed text-fhj-ink/80">
              Les missions auprès de mineurs sont soumises au processus de sélection et aux règles de protection de la
              fondation, à définir avant toute affectation.
            </p>
            <ul className="mt-6 space-y-2 text-sm text-fhj-ink">
              <li>• Tutorat et aide aux devoirs</li>
              <li>• Mentorat et orientation</li>
              <li>• Soutien logistique</li>
              <li>• Communication et compétences professionnelles</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-fhj-navy/10 bg-white p-6 shadow-sm md:p-8">
            <VolunteerForm />
          </div>
        </div>
      </Section>

      <Section id="partenaire" className="bg-fhj-section">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-semibold text-fhj-navy">Devenir partenaire</h2>
            <ul className="mt-6 space-y-2 text-sm text-fhj-ink">
              <li>• Soutien financier</li>
              <li>• Dons de matériel</li>
              <li>• Mécénat de compétences</li>
              <li>• Coopérations éducatives</li>
            </ul>
            <div className="mt-8">
              <StatusBanner>Aucun logo de partenaire n’est affiché tant qu’aucun partenariat validé n’est publié.</StatusBanner>
            </div>
          </div>
          <div className="rounded-2xl border border-fhj-navy/10 bg-white p-6 shadow-sm md:p-8">
            <PartnerForm />
          </div>
        </div>
      </Section>
    </>
  );
}
