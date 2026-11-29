import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { canEditContent } from "@/lib/permissions";
import { sanitizeRichText, savePageRevision } from "@/lib/cms";

const blockSchema = z.object({
  id: z.string().optional(),
  type: z.string(),
  sortOrder: z.number().int(),
  visible: z.boolean(),
  content: z.record(z.string(), z.unknown()),
});

const bodySchema = z.object({
  pageId: z.string(),
  title: z.string().min(1),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  publish: z.boolean().optional(),
  blocks: z.array(blockSchema),
});

function scrubContent(content: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = { ...content };
  for (const key of ["body", "subtitle", "title", "quote", "supportNote", "description"]) {
    if (typeof out[key] === "string") {
      out[key] = sanitizeRichText(out[key] as string);
    }
  }
  if (typeof out.alt === "string") out.alt = sanitizeRichText(out.alt as string);
  return out;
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

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Données invalides" }, { status: 400 });
  }

  const { pageId, title, metaTitle, metaDescription, blocks, publish } = parsed.data;
  const status = publish ? "PUBLISHED" : parsed.data.status;

  await savePageRevision(pageId, status === "PUBLISHED" ? "Avant publication" : "Avant brouillon", session?.user?.id);

  await prisma.cmsPage.update({
    where: { id: pageId },
    data: {
      title,
      metaTitle: metaTitle || null,
      metaDescription: metaDescription || null,
      status,
      publishedAt: status === "PUBLISHED" ? new Date() : undefined,
    },
  });

  await prisma.cmsBlock.deleteMany({ where: { pageId } });
  await prisma.cmsBlock.createMany({
    data: blocks.map((b) => ({
      pageId,
      type: b.type,
      sortOrder: b.sortOrder,
      visible: b.visible,
      content: scrubContent(b.content) as object,
    })),
  });

  await prisma.adminLog.create({
    data: {
      userId: session?.user?.id,
      action: status === "PUBLISHED" ? "cms.publish" : "cms.draft",
      details: `pageId=${pageId}`,
    },
  });

  return NextResponse.json({ ok: true });
}
