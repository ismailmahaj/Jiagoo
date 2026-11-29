import Image from "next/image";
import Link from "next/link";

export function SiteLogo({ variant = "light" }: { variant?: "light" | "dark" }) {
  const onDark = variant === "light";

  return (
    <Link href="/" className="group inline-flex items-center gap-3 focus-visible:outline-offset-4">
      <Image
        src="/logo-fondation-hassen-jiagoo.jpg"
        alt="Logo Fondation Hassen Jiagoo"
        width={48}
        height={48}
        className="h-11 w-11 rounded-sm object-cover object-center shadow-sm ring-1 ring-fhj-gold/30 md:h-12 md:w-12"
        priority
      />
      <span className="hidden min-w-0 flex-col sm:inline-flex">
        <span
          className={`font-display text-sm font-semibold uppercase leading-tight tracking-[0.04em] md:text-base ${
            onDark ? "text-fhj-gold" : "text-fhj-navy"
          }`}
        >
          Fondation
        </span>
        <span
          className={`font-display text-sm font-semibold uppercase leading-tight tracking-[0.04em] md:text-base ${
            onDark ? "text-fhj-gold-light" : "text-fhj-navy"
          }`}
        >
          Hassen Jiagoo
        </span>
      </span>
    </Link>
  );
}
