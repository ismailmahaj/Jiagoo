import Link from "next/link";
import { siteConfig, hasVerifiedContact, verifiedSocialLinks } from "@/lib/site-config";
import { missionSummary, navMain } from "@/lib/site-content";

export function SiteFooter() {
  const social = verifiedSocialLinks();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-fhj-navy/10 bg-fhj-navy text-fhj-cream">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-2 lg:grid-cols-4 md:px-6">
        <div className="lg:col-span-1">
          <p className="font-display text-xl font-semibold tracking-tight text-fhj-cream">{siteConfig.name}</p>
          <p className="mt-3 text-sm leading-relaxed text-fhj-cream/70">{missionSummary}</p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-fhj-gold-light">Navigation</p>
          <ul className="mt-4 space-y-2 text-sm text-fhj-cream/80">
            {navMain.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/faire-un-don" className="hover:text-white">
                Faire un don
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-fhj-gold-light">Contact</p>
          <div className="mt-4 space-y-2 text-sm text-fhj-cream/80">
            {hasVerifiedContact() ? (
              <>
                {siteConfig.contact.email && (
                  <p>
                    <a href={`mailto:${siteConfig.contact.email}`} className="hover:text-white">
                      {siteConfig.contact.email}
                    </a>
                  </p>
                )}
                {siteConfig.contact.phone && <p>{siteConfig.contact.phone}</p>}
                {siteConfig.contact.addressLines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </>
            ) : (
              <p>
                Les coordonnées officielles seront publiées ici dès validation.{" "}
                <Link href="/contact" className="underline decoration-fhj-gold/50 underline-offset-2 hover:text-white">
                  Page contact
                </Link>
              </p>
            )}
            {social.length > 0 && (
              <ul className="flex flex-wrap gap-3 pt-2">
                {social.map((s) => (
                  <li key={s.href}>
                    <a href={s.href} className="hover:text-white" rel="noopener noreferrer" target="_blank">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-fhj-gold-light">Informations</p>
          <ul className="mt-4 space-y-2 text-sm text-fhj-cream/80">
            <li>
              <Link href="/mentions-legales" className="hover:text-white">
                Mentions légales
              </Link>
            </li>
            <li>
              <Link href="/confidentialite" className="hover:text-white">
                Confidentialité
              </Link>
            </li>
            <li>
              <Link href="/livres" className="hover:text-white">
                Livres & eBooks
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-6 text-center text-xs text-fhj-cream/50">
        © {year} {siteConfig.name}
      </div>
    </footer>
  );
}
