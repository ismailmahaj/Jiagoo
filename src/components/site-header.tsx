import Link from "next/link";
import { auth } from "@/auth";
import { MobileNav } from "@/components/site-mobile-nav";
import { SiteLogo } from "@/components/site-logo";
import { HeaderNavLinks } from "@/components/header-nav-links";
import { getNavFromCms } from "@/lib/cms";
import { isStaffRole } from "@/lib/permissions";

export async function SiteHeader() {
  const session = await auth();
  const isAdmin = isStaffRole(session?.user?.role);
  const nav = await getNavFromCms();
  const items = nav.items.map((n) => ({ href: n.href, label: n.label }));

  return (
    <header className="sticky top-0 z-50 bg-fhj-navy text-fhj-cream shadow-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 md:gap-6 md:px-6 md:py-3.5">
        <SiteLogo variant="light" />

        <nav className="hidden flex-1 justify-center lg:flex" aria-label="Navigation principale">
          <HeaderNavLinks items={items} />
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          {session ? (
            <>
              <Link href="/espace-donateur" className="text-sm font-medium text-fhj-cream/80 hover:text-fhj-gold">
                Espace donateur
              </Link>
              {isAdmin && (
                <Link href="/admin" className="text-sm font-medium text-fhj-gold/90 hover:text-fhj-gold">
                  Admin
                </Link>
              )}
            </>
          ) : null}
          <Link
            href="/faire-un-don"
            className="inline-flex min-h-11 items-center rounded-md bg-fhj-gold px-5 py-2.5 text-sm font-semibold text-fhj-navy-deep transition-colors hover:bg-fhj-gold-light"
          >
            Faire un don
          </Link>
        </div>

        <MobileNav session={session} isAdmin={isAdmin} items={items} />
      </div>
    </header>
  );
}
