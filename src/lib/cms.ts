import prisma from "@/lib/prisma";
import { siteConfig } from "@/lib/site-config";

export type CmsBlockType =
  | "hero"
  | "text"
  | "image"
  | "actions_grid"
  | "faq"
  | "testimonials"
  | "stats"
  | "documents"
  | "book"
  | "donate_cta";

const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "strong",
  "em",
  "ul",
  "ol",
  "li",
  "a",
  "h2",
  "h3",
  "h4",
]);

/** Sanitize basique anti-XSS pour contenu enrichi (pas un HTML complet). */
export function sanitizeRichText(input: string): string {
  return input
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/on\w+=["'][^"']*["']/gi, "")
    .replace(/javascript:/gi, "")
    .replace(/<\/?([a-z0-9]+)([^>]*)>/gi, (full, tag: string, attrs: string) => {
      const t = tag.toLowerCase();
      if (!ALLOWED_TAGS.has(t)) return "";
      if (t === "a") {
        const href = /href=["']([^"']+)["']/i.exec(attrs)?.[1] || "";
        if (!href.startsWith("/") && !href.startsWith("https://") && !href.startsWith("mailto:")) {
          return "<a>";
        }
        return `<a href="${href.replace(/"/g, "")}" rel="noopener noreferrer">`;
      }
      return `<${t}>`;
    });
}

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  try {
    const row = await prisma.siteSetting.findUnique({ where: { key } });
    if (!row) return fallback;
    return row.value as T;
  } catch {
    return fallback;
  }
}

export async function setSetting(key: string, value: unknown, updatedBy?: string) {
  return prisma.siteSetting.upsert({
    where: { key },
    create: { key, value: value as object, updatedBy },
    update: { value: value as object, updatedBy },
  });
}

export async function getPublishedPage(slug: string, locale = "fr") {
  return prisma.cmsPage.findFirst({
    where: { slug, locale, status: "PUBLISHED" },
    include: {
      blocks: { where: { visible: true }, orderBy: { sortOrder: "asc" } },
    },
  });
}

export async function getPageForEdit(slug: string, locale = "fr") {
  return prisma.cmsPage.findFirst({
    where: { slug, locale },
    include: {
      blocks: { orderBy: { sortOrder: "asc" } },
      revisions: { orderBy: { createdAt: "desc" }, take: 20 },
    },
  });
}

export async function savePageRevision(pageId: string, label: string, createdBy?: string) {
  const page = await prisma.cmsPage.findUnique({
    where: { id: pageId },
    include: { blocks: { orderBy: { sortOrder: "asc" } } },
  });
  if (!page) return null;
  return prisma.cmsRevision.create({
    data: {
      pageId,
      label,
      createdBy,
      snapshot: {
        title: page.title,
        metaTitle: page.metaTitle,
        metaDescription: page.metaDescription,
        status: page.status,
        blocks: page.blocks,
      },
    },
  });
}

/** Import initial des pages publiques depuis le contenu code (idempotent). */
export async function importDefaultPages(createdBy?: string) {
  const defaults: {
    slug: string;
    title: string;
    blocks: { type: CmsBlockType; content: Record<string, unknown> }[];
  }[] = [
    {
      slug: "accueil",
      title: "Accueil",
      blocks: [
        {
          type: "hero",
          content: {
            title: siteConfig.tagline,
            subtitle:
              "La Fondation Hassen Jiagoo accompagne les jeunes issus des minorités mauriciennes en situation de précarité.",
            primaryCta: { label: "Faire un don", href: "/faire-un-don" },
            secondaryCta: { label: "Demander de l’aide", href: "/demander-de-laide" },
          },
        },
        {
          type: "donate_cta",
          content: {
            title: "Ensemble, ouvrons de nouvelles perspectives.",
            buttonLabel: "Faire un don",
            href: "/faire-un-don",
          },
        },
      ],
    },
    {
      slug: "faire-un-don",
      title: "Faire un don",
      blocks: [
        {
          type: "hero",
          content: {
            title: "L’éducation ouvre des chemins. Votre don aide à les rendre accessibles.",
            subtitle:
              "La Fondation Hassen Jiagoo accompagne des jeunes en situation de précarité à l’île Maurice grâce au soutien scolaire et à l’accompagnement éducatif.",
          },
        },
        {
          type: "text",
          content: {
            body: "Un don mensuel nous aide à prévoir un accompagnement régulier. Choisissez votre montant et gardez la possibilité d’arrêter les prochains prélèvements.",
          },
        },
      ],
    },
  ];

  for (const page of defaults) {
    const existing = await prisma.cmsPage.findFirst({ where: { slug: page.slug, locale: "fr" } });
    if (existing) continue;
    const created = await prisma.cmsPage.create({
      data: {
        slug: page.slug,
        locale: "fr",
        title: page.title,
        status: "PUBLISHED",
        publishedAt: new Date(),
        blocks: {
          create: page.blocks.map((b, i) => ({
            type: b.type,
            sortOrder: i,
            visible: true,
            content: b.content as object,
          })),
        },
      },
    });
    await savePageRevision(created.id, "Import initial", createdBy);
  }

  await setSetting(
    "contact",
    {
      email: siteConfig.contact.email,
      phoneDisplay: siteConfig.contact.phoneDisplay,
      phoneInternational: siteConfig.contact.phoneInternational,
      phoneHref: siteConfig.contact.phoneHref,
      addressLines: siteConfig.contact.addressLines,
      actionArea: siteConfig.contact.actionArea,
    },
    createdBy,
  );

  await setSetting(
    "donations.amounts",
    {
      once: siteConfig.donations.suggestedOnce,
      monthly: siteConfig.donations.suggestedMonthly,
    },
    createdBy,
  );

  await setSetting(
    "email.status",
    {
      publicAddress: siteConfig.email.publicAddress,
      sendingConfigured: siteConfig.email.sendingConfigured,
      fromAddress: siteConfig.email.fromAddress,
      mailboxCreated: false,
      dnsPending: ["MX", "SPF", "DKIM", "DMARC"],
      note: siteConfig.email.mailboxNote,
    },
    createdBy,
  );

  return { imported: defaults.length };
}
