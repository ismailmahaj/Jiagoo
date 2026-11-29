import prisma from "@/lib/prisma";
import { siteConfig } from "@/lib/site-config";
import { CMS_BLOCK_TYPES, defaultBlockContent, type CmsBlockType, isCmsBlockType } from "@/lib/cms-blocks";

export type { CmsBlockType };
export { CMS_BLOCK_TYPES, CMS_BLOCK_LABELS, defaultBlockContent, isCmsBlockType } from "@/lib/cms-blocks";

const ALLOWED_TAGS = new Set(["p", "br", "strong", "em", "ul", "ol", "li", "a", "h2", "h3", "h4"]);

export function sanitizeRichText(input: string): string {
  return input
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/on\w+=["'][^"']*["']/gi, "")
    .replace(/javascript:/gi, "")
    .replace(/<\/?([a-z0-9]+)([^>]*)>/gi, (_full, tag: string, attrs: string) => {
      const t = tag.toLowerCase();
      if (!ALLOWED_TAGS.has(t)) return "";
      if (t === "a") {
        const href = /href=["']([^"']+)["']/i.exec(attrs)?.[1] || "";
        if (!href.startsWith("/") && !href.startsWith("https://") && !href.startsWith("mailto:") && !href.startsWith("#")) {
          return "<a>";
        }
        return `<a href="${href.replace(/"/g, "")}" rel="noopener noreferrer">`;
      }
      return `<${t}>`;
    });
}

export function scrubBlockContent(type: string, content: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = { ...content };
  for (const key of Object.keys(out)) {
    if (typeof out[key] === "string") {
      const s = out[key] as string;
      if (key.includes("Href") || key === "href" || key === "url" || key === "primaryHref" || key === "secondaryHref" || key === "buttonHref") {
        if (s && !s.startsWith("/") && !s.startsWith("https://") && !s.startsWith("mailto:") && !s.startsWith("#") && !s.startsWith("tel:")) {
          out[key] = "";
        }
      } else if (key === "body" || key === "intro" || key === "subtitle" || key === "description" || key === "answer") {
        out[key] = sanitizeRichText(s);
      } else {
        out[key] = s.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "").slice(0, 5000);
      }
    }
  }
  if (type === "donate" || type === "form") {
    delete out.customHtml;
    delete out.script;
  }
  return out;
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

export type PublishedBlock = {
  id: string;
  type: string;
  sortOrder: number;
  visible: boolean;
  content: Record<string, unknown>;
};

export type PublishedSnapshot = {
  title: string;
  metaTitle?: string | null;
  metaDescription?: string | null;
  blocks: PublishedBlock[];
};

export async function getPublishedPageBySlug(slug: string, locale = "fr") {
  const page = await prisma.cmsPage.findFirst({
    where: { slug, locale, status: "PUBLISHED" },
  });
  if (!page?.publishedSnapshot) return null;
  return { page, snapshot: page.publishedSnapshot as PublishedSnapshot };
}

export async function getHomepage(locale = "fr") {
  const page = await prisma.cmsPage.findFirst({
    where: { locale, status: "PUBLISHED", isHomepage: true },
  });
  if (page?.publishedSnapshot) return { page, snapshot: page.publishedSnapshot as PublishedSnapshot };
  return getPublishedPageBySlug("accueil", locale);
}

export async function getPageForEdit(slug: string, locale = "fr") {
  return prisma.cmsPage.findFirst({
    where: { slug, locale },
    include: {
      blocks: { orderBy: { sortOrder: "asc" } },
      revisions: { orderBy: { createdAt: "desc" }, take: 30 },
    },
  });
}

export async function getPageForEditById(id: string) {
  return prisma.cmsPage.findUnique({
    where: { id },
    include: {
      blocks: { orderBy: { sortOrder: "asc" } },
      revisions: { orderBy: { createdAt: "desc" }, take: 30 },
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
        isHomepage: page.isHomepage,
        publishedSnapshot: page.publishedSnapshot,
        blocks: page.blocks,
      },
    },
  });
}

export async function publishPage(pageId: string, userId?: string) {
  const page = await prisma.cmsPage.findUnique({
    where: { id: pageId },
    include: { blocks: { orderBy: { sortOrder: "asc" } } },
  });
  if (!page) throw new Error("Page introuvable");

  await savePageRevision(pageId, "Avant publication", userId);

  if (page.isHomepage) {
    await prisma.cmsPage.updateMany({
      where: { locale: page.locale, NOT: { id: pageId } },
      data: { isHomepage: false },
    });
  }

  const snapshot: PublishedSnapshot = {
    title: page.title,
    metaTitle: page.metaTitle,
    metaDescription: page.metaDescription,
    blocks: page.blocks.map((b) => ({
      id: b.id,
      type: b.type,
      sortOrder: b.sortOrder,
      visible: b.visible,
      content: b.content as Record<string, unknown>,
    })),
  };

  return prisma.cmsPage.update({
    where: { id: pageId },
    data: {
      status: "PUBLISHED",
      publishedAt: new Date(),
      publishedSnapshot: snapshot as object,
    },
  });
}

export async function getNavFromCms() {
  return getSetting<{ items: { href: string; label: string }[] }>("nav.main", {
    items: [
      { href: "/notre-fondation", label: "Notre fondation" },
      { href: "/nos-actions", label: "Nos actions" },
      { href: "/demander-de-laide", label: "Demander de l’aide" },
      { href: "/faire-un-don", label: "Faire un don" },
      { href: "/nous-rejoindre", label: "Nous rejoindre" },
    ],
  });
}

export async function getRedirect(fromPath: string) {
  try {
    return await prisma.cmsRedirect.findUnique({ where: { fromPath } });
  } catch {
    return null;
  }
}

/** Import initial idempotent des contenus actuels. */
export async function importDefaultPages(createdBy?: string) {
  const homeBlocks: { type: CmsBlockType; content: Record<string, unknown> }[] = [
    {
      type: "hero",
      content: {
        ...defaultBlockContent("hero"),
        eyebrow: "Éducation & solidarité à Maurice",
        title: siteConfig.tagline,
        subtitle:
          "La Fondation Hassen Jiagoo accompagne les jeunes issus des minorités mauriciennes en situation de précarité grâce au soutien scolaire, aux aides éducatives et au mentorat.",
        imageUrl: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1600&q=80",
        imageAlt: "Illustration : élèves en classe — image libre de droits",
        primaryLabel: "Faire un don",
        primaryHref: "/faire-un-don",
        secondaryLabel: "Demander de l’aide",
        secondaryHref: "/demander-de-laide",
      },
    },
    {
      type: "image_text",
      content: {
        title: "Chaque jeune mérite de pouvoir construire son avenir.",
        body: "Nous agissons pour rendre l’accompagnement éducatif plus accessible, dans le respect des familles et de la dignité de chaque parcours.",
        imageUrl: "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&w=1200&q=80",
        imageAlt: "Illustration : espace d’apprentissage",
        imagePosition: "right",
        buttonLabel: "Découvrir notre fondation",
        buttonHref: "/notre-fondation",
      },
    },
    {
      type: "actions",
      content: {
        title: "Trois façons d’agir",
        subtitle: "Nos programmes se renforcent mutuellement pour accompagner les jeunes dans la durée.",
        items: [
          {
            title: "Consolider les apprentissages",
            body: "Soutien scolaire et aide aux devoirs.",
            href: "/nos-actions#soutien-scolaire",
          },
          {
            title: "Lever les obstacles matériels",
            body: "Aides liées à la scolarité.",
            href: "/nos-actions#aides-scolaires",
          },
          {
            title: "Accompagner les ambitions",
            body: "Mentorat, confiance et orientation.",
            href: "/nos-actions#mentorat",
          },
        ],
      },
    },
    {
      type: "cta",
      content: {
        title: "Ensemble, ouvrons de nouvelles perspectives.",
        body: "",
        primaryLabel: "Faire un don",
        primaryHref: "/faire-un-don",
        secondaryLabel: "Nous rejoindre",
        secondaryHref: "/nous-rejoindre",
        variant: "navy",
      },
    },
  ];

  const pages: {
    slug: string;
    title: string;
    isHomepage?: boolean;
    blocks: { type: CmsBlockType; content: Record<string, unknown> }[];
  }[] = [
    { slug: "accueil", title: "Accueil", isHomepage: true, blocks: homeBlocks },
    {
      slug: "faire-un-don",
      title: "Faire un don",
      blocks: [
        {
          type: "hero",
          content: {
            ...defaultBlockContent("hero"),
            title: "L’éducation ouvre des chemins. Votre don aide à les rendre accessibles.",
            subtitle:
              "La Fondation Hassen Jiagoo accompagne des jeunes en situation de précarité à l’île Maurice grâce au soutien scolaire et à l’accompagnement éducatif.",
            primaryLabel: "",
            secondaryLabel: "",
          },
        },
        {
          type: "donate",
          content: {
            title: "Choisir mon don",
            intro:
              "Un don mensuel nous aide à prévoir un accompagnement régulier. Choisissez votre montant et gardez la possibilité d’arrêter les prochains prélèvements.",
            showOnce: true,
            showMonthly: true,
          },
        },
      ],
    },
    {
      slug: "notre-fondation",
      title: "Notre fondation",
      blocks: [
        {
          type: "hero",
          content: {
            ...defaultBlockContent("hero"),
            eyebrow: "À propos",
            title: "Notre fondation",
            subtitle: "Une action éducative ancrée à Maurice, portée par une ASBL belge.",
            primaryLabel: "",
            secondaryLabel: "",
          },
        },
        {
          type: "richtext",
          content: {
            body: `<p>${siteConfig.institutional.governanceNote || ""}</p>`,
            align: "left",
          },
        },
      ],
    },
    {
      slug: "contact",
      title: "Contact",
      blocks: [
        {
          type: "hero",
          content: {
            ...defaultBlockContent("hero"),
            title: "Contact",
            subtitle: "Une question ? Écrivez-nous.",
            primaryLabel: "",
            secondaryLabel: "",
          },
        },
        { type: "form", content: { formType: "contact", title: "Formulaire de contact", intro: "" } },
      ],
    },
  ];

  for (const def of pages) {
    let page = await prisma.cmsPage.findFirst({ where: { slug: def.slug, locale: "fr" } });
    if (!page) {
      page = await prisma.cmsPage.create({
        data: {
          slug: def.slug,
          locale: "fr",
          title: def.title,
          isHomepage: !!def.isHomepage,
          status: "DRAFT",
          blocks: {
            create: def.blocks.map((b, i) => ({
              type: b.type,
              sortOrder: i,
              visible: true,
              content: b.content as object,
            })),
          },
        },
      });
    }
    await publishPage(page.id, createdBy);
  }

  await setSetting(
    "nav.main",
    {
      items: [
        { href: "/notre-fondation", label: "Notre fondation" },
        { href: "/nos-actions", label: "Nos actions" },
        { href: "/demander-de-laide", label: "Demander de l’aide" },
        { href: "/faire-un-don", label: "Faire un don" },
        { href: "/nous-rejoindre", label: "Nous rejoindre" },
      ],
    },
    createdBy,
  );

  await setSetting(
    "site.branding",
    {
      logoUrl: "/logo-fondation-hassen-jiagoo.jpg",
      faviconUrl: "/favicon.ico",
      primaryColor: "#0A1F3D",
      accentColor: "#C9A227",
      fontDisplay: "Playfair Display",
      fontBody: "Source Sans 3",
    },
    createdBy,
  );

  await setSetting(
    "donations.amounts",
    {
      once: [...siteConfig.donations.suggestedOnce],
      monthly: [...siteConfig.donations.suggestedMonthly],
      monthlyCustomEnabled: siteConfig.donations.monthlyCustomEnabled,
    },
    createdBy,
  );

  await setSetting(
    "contact",
    {
      email: siteConfig.contact.email,
      phoneDisplay: siteConfig.contact.phoneDisplay,
      phoneInternational: siteConfig.contact.phoneInternational,
      phoneHref: siteConfig.contact.phoneHref,
      addressLines: [...siteConfig.contact.addressLines],
      actionArea: siteConfig.contact.actionArea,
    },
    createdBy,
  );

  return { pages: pages.length };
}
