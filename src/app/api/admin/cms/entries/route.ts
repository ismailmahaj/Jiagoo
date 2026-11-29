import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { canEditContent } from "@/lib/permissions";

const createSchema = z.object({
  collection: z.string(),
  title: z.string().min(1),
  slug: z.string().optional(),
  data: z.record(z.string(), z.unknown()).optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
});

const updateSchema = z.object({
  id: z.string(),
  title: z.string().optional(),
  slug: z.string().nullable().optional(),
  data: z.record(z.string(), z.unknown()).optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
  sortOrder: z.number().int().optional(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!canEditContent(session?.user?.role)) return NextResponse.json({ error: "Interdit" }, { status: 403 });
  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Données invalides" }, { status: 400 });

  const entry = await prisma.cmsEntry.create({
    data: {
      collection: parsed.data.collection,
      title: parsed.data.title,
      slug: parsed.data.slug || null,
      data: (parsed.data.data || {}) as object,
      status: parsed.data.status || "DRAFT",
      publishedAt: parsed.data.status === "PUBLISHED" ? new Date() : null,
    },
  });
  return NextResponse.json({ ok: true, id: entry.id });
}

export async function PUT(req: Request) {
  const session = await auth();
  if (!canEditContent(session?.user?.role)) return NextResponse.json({ error: "Interdit" }, { status: 403 });
  const parsed = updateSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Données invalides" }, { status: 400 });

  const entry = await prisma.cmsEntry.update({
    where: { id: parsed.data.id },
    data: {
      title: parsed.data.title,
      slug: parsed.data.slug === undefined ? undefined : parsed.data.slug,
      data: parsed.data.data ? (parsed.data.data as object) : undefined,
      status: parsed.data.status,
      sortOrder: parsed.data.sortOrder,
      publishedAt: parsed.data.status === "PUBLISHED" ? new Date() : undefined,
    },
  });
  return NextResponse.json({ ok: true, id: entry.id });
}

export async function DELETE(req: Request) {
  const session = await auth();
  if (!canEditContent(session?.user?.role)) return NextResponse.json({ error: "Interdit" }, { status: 403 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id manquant" }, { status: 400 });
  await prisma.cmsEntry.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
