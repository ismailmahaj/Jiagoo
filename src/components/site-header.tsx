import Link from "next/link";
import { auth } from "@/auth";
import { MobileNav } from "@/components/site-mobile-nav";
import { SiteLogo } from "@/components/site-logo";
import { HeaderNavLinks } from "@/components/header-nav-links";
import { navMain } from "@/lib/site-content";

export async function SiteHeader() {
  const session = await auth();
  const isAdmin = session?.user?.role === "ADMIN";
  const items = navMain.map((n) => ({ href: n.href, label: n.label }));

  return (
    <header className="sticky top-0 z-50 border-b border-fhj-navy/15 bg-fhj-navy/95 text-fhj-cream backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 md:gap-6 md:px-6 md:py-4">
        <SiteLogo variant="light" />

        <nav className="hidden flex-1 justify-center lg:flex" aria-label="Navigation principale">
          <HeaderNavLinks items={items} />
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {session ? (
            <>
              <Link
                href="/espace-donateur"
                className="text-sm font-medium text-fhj-cream/85 transition-colors hover:text-white"
              >
                Espace donateur
              </Link>
              {isAdmin && (
                <Link href="/admin" className="text-sm font-medium text-fhj-gold-light hover:text-fhj-gold">
                  Admin
                </Link>
              )}
            </>
          ) : null}
          <Link
            href="/faire-un-don"
            className="inline-flex min-h-11 items-center rounded-full bg-fhj-gold px-5 py-2.5 text-sm font-semibold text-fhj-navy-deep shadow-sm transition-colors hover:bg-fhj-gold-light"
          >
            Faire un don
          </Link>
        </div>

        <MobileNav session={session} isAdmin={isAdmin} items={items} />
      </div>
    </header>
  );
}
