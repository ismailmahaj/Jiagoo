/**
 * Configuration centrale du site public.
 * Remplir uniquement des informations validées — laisser null sinon.
 * Ne jamais inventer de coordonnées, logos partenaires ou agréments.
 */

export const siteConfig = {
  name: "Fondation Hassen Jiagoo",
  tagline: "L’éducation ouvre des chemins. Ensemble, rendons-les accessibles.",
  locale: "fr",
  /** Préparation i18n — pas de sélecteur tant que l’anglais n’est pas prêt. */
  localesAvailable: ["fr"] as const,
  url: process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") || "http://localhost:3000",

  contact: {
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || null,
    phone: process.env.NEXT_PUBLIC_CONTACT_PHONE?.trim() || null,
    addressLines: process.env.NEXT_PUBLIC_CONTACT_ADDRESS?.trim()
      ? process.env.NEXT_PUBLIC_CONTACT_ADDRESS.split("|").map((s) => s.trim()).filter(Boolean)
      : ([] as string[]),
  },

  social: {
    facebook: process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK?.trim() || null,
    instagram: process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM?.trim() || null,
    linkedin: process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN?.trim() || null,
  },

  legal: {
    entityName: process.env.NEXT_PUBLIC_LEGAL_ENTITY?.trim() || null,
    registrationNumber: process.env.NEXT_PUBLIC_LEGAL_REGISTRATION?.trim() || null,
    publisher: process.env.NEXT_PUBLIC_LEGAL_PUBLISHER?.trim() || null,
    hostName: process.env.NEXT_PUBLIC_LEGAL_HOST?.trim() || null,
    hostAddress: process.env.NEXT_PUBLIC_LEGAL_HOST_ADDRESS?.trim() || null,
    dataController: process.env.NEXT_PUBLIC_LEGAL_DATA_CONTROLLER?.trim() || null,
  },

  donations: {
    /** Désactive la collecte si Stripe n’est pas configuré. */
    stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY?.trim()),
    currency: (process.env.NEXT_PUBLIC_DONATION_CURRENCY || "eur").toLowerCase(),
    currencyLabel: process.env.NEXT_PUBLIC_DONATION_CURRENCY_LABEL || "EUR",
    suggestedAmounts: [20, 50, 100, 200],
    /** Mensuel uniquement si le prestataire le permet (Stripe Subscriptions à brancher). */
    monthlyEnabled: process.env.NEXT_PUBLIC_DONATION_MONTHLY === "true",
  },

  /** Contenu institutionnel : n’afficher que si renseigné. */
  institutional: {
    presidencyMessage: null as string | null,
    leadership: [] as { name: string; role: string }[],
    governanceNote: null as string | null,
    documents: [] as { title: string; href: string }[],
    reports: [] as { title: string; href: string; year?: string }[],
    testimonials: [] as { quote: string; attribution: string }[],
  },
} as const;

export function hasVerifiedContact(): boolean {
  return Boolean(siteConfig.contact.email || siteConfig.contact.phone || siteConfig.contact.addressLines.length);
}

export function verifiedSocialLinks(): { label: string; href: string }[] {
  const out: { label: string; href: string }[] = [];
  if (siteConfig.social.facebook) out.push({ label: "Facebook", href: siteConfig.social.facebook });
  if (siteConfig.social.instagram) out.push({ label: "Instagram", href: siteConfig.social.instagram });
  if (siteConfig.social.linkedin) out.push({ label: "LinkedIn", href: siteConfig.social.linkedin });
  return out;
}
