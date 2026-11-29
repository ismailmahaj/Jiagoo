import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { canEditContent } from "@/lib/permissions";
import { publishPage, savePageRevision, scrubBlockContent } from "@/lib/cms";

const blockSchema = z.object({
  id: z.string().optional(),
  type: z.string(),
  sortOrder: z.number().int(),
  visible: z.boolean(),
  content: z.record(z.string(), z.unknown()),
});

const putSchema = z.object({
  pageId: z.string(),
  slug: z.string().min(1).optional(),
  title: z.string().min(1),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  isHomepage: z.boolean().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
  publish: z.boolean().optional(),
  blocks: z.array(blockSchema),
});

const createSchema = z.object({
  title: z.string().min(1),
  slug: z.string().min(1),
  locale: z.string().default("fr"),
  duplicateFromId: z.string().optional(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!canEditContent(session?.user?.role)) {
    return NextResponse.json({ error: "Interdit" }, { status: 403 });
  }

  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Données invalides" }, { status: 400 });

  const slug = parsed.data.slug.replace(/^\/+/, "").replace(/\s+/g, "-");
  const exists = await prisma.cmsPage.findFirst({ where: { slug, locale: parsed.data.locale } });
  if (exists) return NextResponse.json({ error: "Cette URL existe déjà." }, { status: 409 });

  if (parsed.data.duplicateFromId) {
    const source = await prisma.cmsPage.findUnique({
      where: { id: parsed.data.duplicateFromId },
      include: { blocks: { orderBy: { sortOrder: "asc" } } },
    });
    if (!source) return NextResponse.json({ error: "Page source introuvable" }, { status: 404 });
    const page = await prisma.cmsPage.create({
      data: {
        slug,
        locale: parsed.data.locale,
        title: parsed.data.title,
        metaTitle: source.metaTitle,
        metaDescription: source.metaDescription,
        status: "DRAFT",
        blocks: {
          create: source.blocks.map((b) => ({
            type: b.type,
            sortOrder: b.sortOrder,
            visible: b.visible,
            content: b.content as object,
          })),
        },
      },
    });
    await prisma.adminLog.create({
      data: { userId: session?.user?.id, action: "cms.duplicate", details: `from=${source.id}; to=${page.id}` },
    });
    return NextResponse.json({ ok: true, pageId: page.id, slug: page.slug });
  }

  const page = await prisma.cmsPage.create({
    data: {
      slug,
      locale: parsed.data.locale,
      title: parsed.data.title,
      status: "DRAFT",
      blocks: {
        create: [
          {
            type: "hero",
            sortOrder: 0,
            visible: true,
            content: { title: parsed.data.title, subtitle: "", primaryLabel: "", primaryHref: "" },
          },
        ],
      },
    },
  });

  return NextResponse.json({ ok: true, pageId: page.id, slug: page.slug });
}

export async function PUT(req: Request) {
  const session = await auth();
  if (!canEditContent(session?.user?.role)) {
    return NextResponse.json({ error: "Interdit" }, { status: 403 });
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  }

  const parsed = putSchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "Données invalides" }, { status: 400 });

  const { pageId, title, metaTitle, metaDescription, blocks, publish, isHomepage } = parsed.data;
  const page = await prisma.cmsPage.findUnique({ where: { id: pageId } });
  if (!page) return NextResponse.json({ error: "Page introuvable" }, { status: 404 });

  let slug = parsed.data.slug?.replace(/^\/+/, "").replace(/\s+/g, "-") || page.slug;
  if (slug !== page.slug) {
    const clash = await prisma.cmsPage.findFirst({ where: { slug, locale: page.locale, NOT: { id: pageId } } });
    if (clash) return NextResponse.json({ error: "URL déjà utilisée" }, { status: 409 });
    if (page.status === "PUBLISHED") {
      await prisma.cmsRedirect.upsert({
        where: { fromPath: `/${page.slug}` },
        create: { fromPath: `/${page.slug}`, toPath: `/${slug}`, permanent: true },
        update: { toPath: `/${slug}`, permanent: true },
      });
    }
  }

  await savePageRevision(pageId, publish ? "Avant publication" : "Avant brouillon", session?.user?.id);

  if (isHomepage) {
    await prisma.cmsPage.updateMany({
      where: { locale: page.locale, NOT: { id: pageId } },
      data: { isHomepage: false },
    });
  }

  await prisma.cmsPage.update({
    where: { id: pageId },
    data: {
      title,
      slug,
      metaTitle: metaTitle || null,
      metaDescription: metaDescription || null,
      isHomepage: !!isHomepage,
      status: publish ? "PUBLISHED" : "DRAFT",
    },
  });

  await prisma.cmsBlock.deleteMany({ where: { pageId } });
  await prisma.cmsBlock.createMany({
    data: blocks.map((b) => ({
      pageId,
      type: b.type,
      sortOrder: b.sortOrder,
      visible: b.visible,
      content: scrubBlockContent(b.type, b.content) as object,
    })),
  });

  if (publish) {
    await publishPage(pageId, session?.user?.id);
  }

  await prisma.adminLog.create({
    data: {
      userId: session?.user?.id,
      action: publish ? "cms.publish" : "cms.draft",
      details: `pageId=${pageId}; slug=${slug}`,
    },
  });

  return NextResponse.json({ ok: true, pageId, slug });
}
