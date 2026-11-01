import type { ReactNode } from "react";

export function PageHero({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="border-b border-fhj-navy/10 bg-fhj-navy text-fhj-cream">
      <div className="mx-auto max-w-7xl px-4 py-14 md:px-6 md:py-20">
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-fhj-gold-light">{eyebrow}</p>
        )}
        <h1 className="mt-3 max-w-3xl font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl lg:text-[2.75rem]">
          {title}
        </h1>
        {children && <div className="mt-5 max-w-2xl text-base leading-relaxed text-fhj-cream/80 md:text-lg">{children}</div>}
      </div>
    </header>
  );
}
