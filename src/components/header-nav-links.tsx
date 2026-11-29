"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = { href: string; label: string };

export function HeaderNavLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname();

  return (
    <ul className="flex flex-wrap items-center justify-center gap-1 xl:gap-2">
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              className={`relative px-3 py-2 text-sm font-medium transition-colors ${
                active ? "text-fhj-gold" : "text-fhj-cream/85 hover:text-fhj-gold-light"
              }`}
              aria-current={active ? "page" : undefined}
            >
              {item.label}
              {active && <span className="absolute inset-x-3 -bottom-0.5 h-px bg-fhj-gold" aria-hidden />}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
