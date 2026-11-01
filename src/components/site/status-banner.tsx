import type { ReactNode } from "react";

/** Indique clairement qu’un contenu ou une intégration n’est pas encore disponible. */
export function StatusBanner({ children }: { children: ReactNode }) {
  return (
    <div
      role="status"
      className="rounded-xl border border-fhj-gold/35 bg-fhj-gold/10 px-4 py-3 text-sm leading-relaxed text-fhj-ink"
    >
      {children}
    </div>
  );
}
