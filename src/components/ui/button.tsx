import Link from "next/link";
import type { ReactNode } from "react";

const variants = {
  primary: "bg-fhj-navy text-fhj-cream hover:bg-fhj-navy-mid shadow-sm border border-transparent",
  secondary: "bg-transparent text-fhj-navy border-2 border-fhj-navy/25 hover:border-fhj-navy/50 hover:bg-fhj-navy/5",
  gold: "bg-fhj-gold text-fhj-navy-deep font-semibold hover:bg-fhj-gold-light shadow-sm border border-transparent",
  ghost: "bg-transparent text-fhj-navy border border-fhj-navy/20 hover:bg-fhj-navy/5",
} as const;

type Variant = keyof typeof variants;

function cn(variant: Variant, className?: string) {
  return `inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fhj-navy disabled:opacity-60 ${variants[variant]} ${className ?? ""}`;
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
