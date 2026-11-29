import Link from "next/link";
import type { ReactNode } from "react";

/** Charte logo : CTA or sur fond marine, ou marine sur fond clair. */
const variants = {
  primary:
    "bg-fhj-gold text-fhj-navy-deep hover:bg-fhj-gold-light border border-transparent font-semibold shadow-[0_1px_2px_rgba(10,31,61,0.12)]",
  secondary:
    "bg-transparent text-fhj-navy border border-fhj-navy/25 hover:border-fhj-navy/50 hover:bg-fhj-navy/[0.04]",
  ghost: "bg-transparent text-fhj-ink border border-transparent hover:bg-fhj-navy/[0.05]",
  onDark:
    "bg-fhj-gold text-fhj-navy-deep hover:bg-fhj-gold-light border border-transparent font-semibold",
  onDarkSecondary:
    "bg-transparent text-fhj-cream border border-fhj-gold/50 hover:bg-fhj-gold/10",
  gold: "bg-fhj-gold text-fhj-navy-deep hover:bg-fhj-gold-light border border-transparent font-semibold",
} as const;

type Variant = keyof typeof variants;

function cn(variant: Variant, className?: string) {
  return `inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-6 py-3 text-sm tracking-wide transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fhj-gold disabled:opacity-60 ${variants[variant]} ${className ?? ""}`;
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
  className,
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  className?: string;
}) {
  return (
    <Link href={href} className={cn(variant, className)}>
      {children}
    </Link>
  );
}

export function Button({
  href,
  children,
  variant = "primary",
  className,
  type = "button",
  disabled,
  onClick,
}: {
  href?: string;
  children: ReactNode;
  variant?: Variant;
  className?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onClick?: () => void;
}) {
  if (href) {
    return (
      <Link href={href} className={cn(variant, className)}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} disabled={disabled} onClick={onClick} className={cn(variant, className)}>
      {children}
    </button>
  );
}
