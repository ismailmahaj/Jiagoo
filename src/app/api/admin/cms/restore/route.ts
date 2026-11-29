import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { savePageRevision } from "@/lib/cms";
import { canEditContent } from "@/lib/permissions";

const bodySchema = z.object({
  pageId: z.string(),
  revisionId: z.string(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!canEditContent(session?.user?.role)) {
    return NextResponse.json({ error: "Interdit" }, { status: 403 });
  }

  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Données invalides" }, { status: 400 });

  const revision = await prisma.cmsRevision.findFirst({
    where: { id: parsed.data.revisionId, pageId: parsed.data.pageId },
  });
  if (!revision) return NextResponse.json({ error: "Révision introuvable" }, { status: 404 });

  await savePageRevision(parsed.data.pageId, "Avant restauration", session?.user?.id);

  const snap = revision.snapshot as {
    title?: string;
    metaTitle?: string | null;
    metaDescription?: string | null;
    status?: "DRAFT" | "PUBLISHED" | "ARCHIVED";
    isHomepage?: boolean;
    publishedSnapshot?: object;
    blocks?: { type: string; sortOrder: number; visible: boolean; content: object }[];
  };

  await prisma.cmsPage.update({
    where: { id: parsed.data.pageId },
    data: {
      title: snap.title || undefined,
      metaTitle: snap.metaTitle ?? undefined,
      metaDescription: snap.metaDescription ?? undefined,
      status: snap.status || "DRAFT",
      isHomepage: snap.isHomepage ?? undefined,
      publishedSnapshot: snap.publishedSnapshot ?? undefined,
    },
  });

  await prisma.cmsBlock.deleteMany({ where: { pageId: parsed.data.pageId } });
  if (snap.blocks?.length) {
    await prisma.cmsBlock.createMany({
      data: snap.blocks.map((b) => ({
        pageId: parsed.data.pageId,
        type: b.type,
        sortOrder: b.sortOrder,
        visible: b.visible,
        content: b.content,
      })),
    });
  }

  return NextResponse.json({ ok: true });
}
