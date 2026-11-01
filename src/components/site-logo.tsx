import Link from "next/link";

/** Signature typographique — pas de sceau inventé. */
export function SiteLogo({ variant = "light" }: { variant?: "light" | "dark" }) {
  const onDark = variant === "light";
  return (
    <Link href="/" className="group inline-flex min-w-0 flex-col focus-visible:outline-offset-4">
      <span
        className={`font-display text-lg font-semibold leading-tight tracking-tight transition-opacity group-hover:opacity-90 md:text-xl ${
          onDark ? "text-fhj-cream" : "text-fhj-navy"
        }`}
      >
        Fondation Hassen Jiagoo
      </span>
      <span className={`mt-0.5 text-[10px] font-medium uppercase tracking-[0.14em] md:text-[11px] ${onDark ? "text-fhj-gold-light/90" : "text-fhj-gold-mid"}`}>
        Éducation & solidarité
      </span>
    </Link>
  );
}
