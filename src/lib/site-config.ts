/**
 * Configuration centrale du site public.
 * Les valeurs ci-dessous sont validées par la fondation (ASBL belge).
 * L’e-mail info@… s’affiche ; l’envoi SMTP/Resend reste à activer séparément.
 */

export const siteConfig = {
  name: "Fondation Hassen Jiagoo",
  legalName: "Fondation Hassen Jiagoo ASBL",
  tagline: "L’éducation ouvre des chemins. Ensemble, rendons-les accessibles.",
  locale: "fr",
  localesAvailable: ["fr"] as const,
  localesPrepared: ["fr", "en", "nl"] as const,
  url: process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") || "https://www.fondationhassenjiagoo.com",

  contact: {
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "info@fondationhassenjiagoo.com",
    phoneDisplay: process.env.NEXT_PUBLIC_CONTACT_PHONE?.trim() || "0492 08 28 28",
    phoneInternational: process.env.NEXT_PUBLIC_CONTACT_PHONE_INTL?.trim() || "+32 492 08 28 28",
    phoneHref: process.env.NEXT_PUBLIC_CONTACT_PHONE_HREF?.trim() || "tel:+32492082828",
    addressLines: (
      process.env.NEXT_PUBLIC_CONTACT_ADDRESS?.trim() ||
      "Bruggestraat 124|8970 Poperinge|Belgique"
    )
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean),
    /** Zone d’action (distincte du siège). */
    actionArea: "Île Maurice",
  },

  social: {
    facebook: process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK?.trim() || null,
    instagram: process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM?.trim() || null,
    linkedin: process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN?.trim() || null,
  },

  legal: {
    entityName: process.env.NEXT_PUBLIC_LEGAL_ENTITY?.trim() || "Fondation Hassen Jiagoo ASBL",
    legalForm: "ASBL",
    registrationNumber: process.env.NEXT_PUBLIC_LEGAL_REGISTRATION?.trim() || "0891.061.004",
    country: "Belgique",
    publisher: process.env.NEXT_PUBLIC_LEGAL_PUBLISHER?.trim() || "Fondation Hassen Jiagoo ASBL",
    hostName: process.env.NEXT_PUBLIC_LEGAL_HOST?.trim() || "Railway",
    hostAddress:
      process.env.NEXT_PUBLIC_LEGAL_HOST_ADDRESS?.trim() ||
      "Railway Corp. — hébergement cloud (voir railway.app)",
    dataController:
      process.env.NEXT_PUBLIC_LEGAL_DATA_CONTROLLER?.trim() || "Fondation Hassen Jiagoo ASBL",
  },

  donations: {
    stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY?.trim()),
    paypalConfigured: Boolean(
      process.env.PAYPAL_CLIENT_ID?.trim() && process.env.PAYPAL_CLIENT_SECRET?.trim(),
    ),
    paypalMode: (process.env.PAYPAL_MODE === "live" ? "live" : "sandbox") as "live" | "sandbox",
    currency: (process.env.NEXT_PUBLIC_DONATION_CURRENCY || "eur").toLowerCase(),
    currencyLabel: process.env.NEXT_PUBLIC_DONATION_CURRENCY_LABEL || "EUR",
    suggestedOnce: [10, 25, 50] as number[],
    suggestedMonthly: [5, 10, 20] as number[],
    monthlyEnabled: process.env.NEXT_PUBLIC_DONATION_MONTHLY !== "false",
    /** Montant libre mensuel : nécessite création de plan dynamique ou désactivation honnête. */
    monthlyCustomEnabled: process.env.NEXT_PUBLIC_DONATION_MONTHLY_CUSTOM === "true",
  },

  email: {
    /** Affiché publiquement. */
    publicAddress: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "info@fondationhassenjiagoo.com",
    /** Expéditeur transactionnel — uniquement si boîte / Resend vérifié. */
    fromAddress: process.env.RESEND_FROM?.trim() || null,
    sendingConfigured: Boolean(process.env.RESEND_API_KEY?.trim() && process.env.RESEND_FROM?.trim()),
    mailboxNote:
      "La boîte info@fondationhassenjiagoo.com doit être créée chez le fournisseur de messagerie. Le code n’ouvre pas de boîte e-mail.",
  },

  institutional: {
    presidencyMessage: null as string | null,
    leadership: [] as { name: string; role: string }[],
    governanceNote:
      "Organisme de droit belge (ASBL). Le siège est en Belgique ; les actions éducatives se déroulent principalement à l’île Maurice." as string | null,
    documents: [] as { title: string; href: string }[],
    reports: [] as { title: string; href: string; year?: string }[],
    testimonials: [] as { quote: string; attribution: string }[],
  },

  boutique: {
    romanBlock: {
      enabled: process.env.NEXT_PUBLIC_ROMAN_BLOCK === "true",
      title: process.env.NEXT_PUBLIC_ROMAN_TITLE?.trim() || "On finira par en rire",
      description:
        process.env.NEXT_PUBLIC_ROMAN_DESCRIPTION?.trim() ||
        "Découvrir le roman et soutenir autrement les actions éducatives de la fondation.",
      coverImage: process.env.NEXT_PUBLIC_ROMAN_COVER?.trim() || null,
      href: process.env.NEXT_PUBLIC_ROMAN_HREF?.trim() || null,
      supportNote:
        process.env.NEXT_PUBLIC_ROMAN_SUPPORT_NOTE?.trim() ||
        "Les modalités de soutien liées à cette œuvre seront précisées dès validation.",
    },
  },
} as const;

export function hasVerifiedContact(): boolean {
  return Boolean(
    siteConfig.contact.email || siteConfig.contact.phoneDisplay || siteConfig.contact.addressLines.length,
  );
}

export function verifiedSocialLinks(): { label: string; href: string }[] {
  const out: { label: string; href: string }[] = [];
  if (siteConfig.social.facebook) out.push({ label: "Facebook", href: siteConfig.social.facebook });
  if (siteConfig.social.instagram) out.push({ label: "Instagram", href: siteConfig.social.instagram });
  if (siteConfig.social.linkedin) out.push({ label: "LinkedIn", href: siteConfig.social.linkedin });
  return out;
}

export function donationsAvailable(): boolean {
  return siteConfig.donations.paypalConfigured || siteConfig.donations.stripeConfigured;
}
