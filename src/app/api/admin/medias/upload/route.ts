import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { canEditContent } from "@/lib/permissions";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "application/pdf"]);
const MAX = 8 * 1024 * 1024;

export async function POST(req: Request) {
  const session = await auth();
  if (!canEditContent(session?.user?.role)) {
    return NextResponse.json({ error: "Interdit" }, { status: 403 });
  }

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Fichier manquant" }, { status: 400 });
  }
  if (!ALLOWED.has(file.type)) {
    return NextResponse.json({ error: "Format non autorisé" }, { status: 400 });
  }
  if (file.size > MAX) {
    return NextResponse.json({ error: "Fichier trop volumineux" }, { status: 400 });
  }

  const publicationOk = form.get("publicationOk") === "1";
  const alt = String(form.get("alt") || "").slice(0, 300);
  const rightsNote = String(form.get("rightsNote") || "").slice(0, 2000);

  const ext = file.type === "application/pdf" ? "pdf" : file.type.split("/")[1] || "bin";
  const filename = `${Date.now()}-${randomUUID().slice(0, 8)}.${ext}`;
  const dir = process.env.UPLOAD_DIR || path.join(process.cwd(), "public", "uploads", "media");
  await mkdir(dir, { recursive: true });
  const buf = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(dir, filename), buf);

  const url = `/uploads/media/${filename}`;
  const asset = await prisma.mediaAsset.create({
    data: {
      filename,
      mimeType: file.type,
      sizeBytes: file.size,
      url,
      alt: alt || null,
      rightsNote: rightsNote || null,
      publicationOk,
      visibility: "PUBLIC",
      uploadedBy: session?.user?.id,
    },
  });

  await prisma.adminLog.create({
    data: {
      userId: session?.user?.id,
      action: "media.upload",
      details: `id=${asset.id}; mime=${asset.mimeType}; size=${asset.sizeBytes}`,
    },
  });

  return NextResponse.json({ ok: true, asset });
}
