"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import type { Session } from "next-auth";
import type { NavItem } from "@/components/header-nav-links";

export function MobileNav({
  session,
  isAdmin,
  items,
}: {
  session: Session | null;
  isAdmin: boolean;
  items: NavItem[];
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const panelId = useId();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="flex items-center gap-2 lg:hidden">
      <Link
        href="/faire-un-don"
        className="inline-flex min-h-10 items-center rounded-full bg-fhj-gold px-3 py-2 text-xs font-semibold text-fhj-navy-deep"
      >
        Faire un don
      </Link>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
        className="rounded-lg border border-fhj-cream/30 p-2 text-fhj-cream"
        onClick={() => setOpen((o) => !o)}
      >
        {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
      </button>
      {open && (
        <div
          id={panelId}
          className="absolute left-0 right-0 top-full z-50 max-h-[min(85vh,calc(100dvh-4rem))] overflow-y-auto border-b border-fhj-navy/20 bg-fhj-navy-deep px-4 py-4 shadow-xl"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navigation"
        >
          <ul className="flex flex-col gap-1">
            {items.map((l) => {
              const active = pathname === l.href || pathname.startsWith(`${l.href}/`);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className={`block rounded-lg px-3 py-3 text-sm font-medium ${
                      active ? "bg-fhj-cream/10 text-fhj-gold-light" : "text-fhj-cream/90 hover:bg-white/5"
                    }`}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 space-y-2 border-t border-white/10 pt-4">
            <Link href="/contact" className="block rounded-lg px-3 py-3 text-sm text-fhj-cream/85 hover:bg-white/5">
              Contact
            </Link>
            {session ? (
              <>
                <Link href="/espace-donateur" className="block rounded-lg px-3 py-3 text-sm text-fhj-gold-light">
                  Espace donateur
                </Link>
                {isAdmin && (
                  <Link href="/admin" className="block rounded-lg px-3 py-3 text-sm text-fhj-gold-light">
                    Admin
                  </Link>
                )}
                <Link href="/api/auth/signout?callbackUrl=/" className="block rounded-lg px-3 py-3 text-sm text-white/60">
                  Déconnexion
                </Link>
              </>
            ) : (
              <Link href="/connexion" className="block rounded-lg border border-fhj-cream/30 px-3 py-3 text-center text-sm text-fhj-cream">
                Se connecter
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
