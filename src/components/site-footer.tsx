import Link from "next/link";
import { siteConfig, hasVerifiedContact, verifiedSocialLinks } from "@/lib/site-config";
import { missionSummary, navMain } from "@/lib/site-content";

export function SiteFooter() {
  const social = verifiedSocialLinks();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto bg-fhj-navy text-fhj-cream">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-2 md:px-6 lg:grid-cols-4">
        <div>
          <p className="font-display text-xl font-semibold tracking-tight text-fhj-gold">{siteConfig.name}</p>
          <div className="accent-line mt-4" aria-hidden />
          <p className="mt-4 text-sm leading-relaxed text-fhj-cream/75">{missionSummary}</p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-fhj-gold/80">Navigation</p>
          <ul className="mt-4 space-y-2 text-sm text-fhj-cream/85">
            {navMain.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-fhj-gold">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/livres" className="hover:text-fhj-gold">
                Notre boutique
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-fhj-gold/80">Contact</p>
          <div className="mt-4 space-y-2 text-sm text-fhj-cream/85">
            {hasVerifiedContact() ? (
              <>
                {siteConfig.contact.email && (
                  <p>
                    <a href={`mailto:${siteConfig.contact.email}`} className="hover:text-fhj-gold">
                      {siteConfig.contact.email}
                    </a>
                  </p>
                )}
                {siteConfig.contact.phoneDisplay && (
                  <p>
                    <a href={siteConfig.contact.phoneHref} className="hover:text-fhj-gold">
                      {siteConfig.contact.phoneDisplay}
                    </a>
                    <span className="mt-1 block text-xs text-fhj-cream/55">
                      ({siteConfig.contact.phoneInternational})
                    </span>
                  </p>
                )}
                {siteConfig.contact.addressLines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
                <p className="pt-2 text-xs text-fhj-cream/55">
                  Siège en Belgique · Actions à {siteConfig.contact.actionArea}
                </p>
              </>
            ) : (
              <p>
                Les coordonnées officielles seront publiées dès validation.{" "}
                <Link href="/contact" className="underline decoration-fhj-gold/50 underline-offset-2 hover:text-fhj-gold">
                  Page contact
                </Link>
              </p>
            )}
            {social.length > 0 && (
              <ul className="flex flex-wrap gap-3 pt-2">
                {social.map((s) => (
                  <li key={s.href}>
                    <a href={s.href} className="hover:text-fhj-gold" rel="noopener noreferrer" target="_blank">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-fhj-gold/80">Informations</p>
          <ul className="mt-4 space-y-2 text-sm text-fhj-cream/85">
            <li>
              <Link href="/faire-un-don" className="hover:text-fhj-gold">
                Faire un don
              </Link>
            </li>
            <li>
              <Link href="/mentions-legales" className="hover:text-fhj-gold">
                Mentions légales
              </Link>
            </li>
            <li>
              <Link href="/confidentialite" className="hover:text-fhj-gold">
                Confidentialité
              </Link>
            </li>
            <li>
              <Link href="/livres" className="hover:text-fhj-gold">
                Livres & eBooks
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-6 text-center text-xs text-fhj-cream/50">
        © {year} {siteConfig.name} · {siteConfig.legal.legalForm} · BCE {siteConfig.legal.registrationNumber}
      </div>
    </footer>
  );
}
