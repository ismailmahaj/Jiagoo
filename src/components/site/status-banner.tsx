import type { ReactNode } from "react";

export function StatusBanner({ children }: { children: ReactNode }) {
  return (
    <div
      role="status"
      className="rounded-lg border border-fhj-navy/10 bg-fhj-white px-4 py-3 text-sm leading-relaxed text-fhj-ink shadow-[0_1px_2px_rgba(10,31,61,0.05)]"
    >
      <span className="mb-2 block h-0.5 w-8 bg-fhj-gold" aria-hidden />
      {children}
    </div>
  );
}
