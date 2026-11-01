import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-fhj-cream px-4 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-fhj-gold-mid">Erreur 404</p>
      <h1 className="mt-3 font-display text-3xl font-semibold text-fhj-navy md:text-4xl">Page introuvable</h1>
      <p className="mt-4 max-w-md text-sm text-fhj-ink/75">
        Cette adresse n’existe pas ou a été déplacée. Vous pouvez revenir à l’accueil ou découvrir nos actions.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/">Accueil</ButtonLink>
        <ButtonLink href="/nos-actions" variant="secondary">
          Nos actions
        </ButtonLink>
        <Link href="/contact" className="inline-flex min-h-11 items-center px-4 text-sm font-medium text-fhj-navy underline-offset-2 hover:underline">
          Contact
        </Link>
      </div>
    </div>
  );
}
