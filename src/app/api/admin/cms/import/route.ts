import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { canEditContent } from "@/lib/permissions";
import { importDefaultPages } from "@/lib/cms";
import prisma from "@/lib/prisma";

export async function POST() {
  const session = await auth();
  if (!canEditContent(session?.user?.role)) {
    return NextResponse.json({ error: "Interdit" }, { status: 403 });
  }

  try {
    const result = await importDefaultPages(session?.user?.id);
    await prisma.adminLog.create({
      data: {
        userId: session?.user?.id,
        action: "cms.import",
        details: JSON.stringify(result),
      },
    });
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error("[cms import]", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Import impossible (schéma CMS manquant ?)." }, { status: 500 });
  }
}
