import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { canEditContent } from "@/lib/permissions";
import { setSetting } from "@/lib/cms";
import prisma from "@/lib/prisma";

export async function PUT(req: Request) {
  const session = await auth();
  if (!canEditContent(session?.user?.role)) {
    return NextResponse.json({ error: "Interdit" }, { status: 403 });
  }

  let body: {
    nav?: unknown;
    contact?: unknown;
    branding?: unknown;
    footer?: unknown;
    donations?: { once: number[]; monthly: number[]; monthlyCustomEnabled?: boolean };
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  }

  const uid = session?.user?.id;
  if (body.nav) await setSetting("nav.main", body.nav, uid);
  if (body.contact) await setSetting("contact", body.contact, uid);
  if (body.branding) await setSetting("site.branding", body.branding, uid);
  if (body.footer) await setSetting("footer", body.footer, uid);
  if (body.donations) {
    await setSetting(
      "donations.amounts",
      {
        once: body.donations.once,
        monthly: body.donations.monthly,
        monthlyCustomEnabled: !!body.donations.monthlyCustomEnabled,
      },
      uid,
    );
  }

  await prisma.adminLog.create({
    data: { userId: uid, action: "cms.settings", details: "update" },
  });

  return NextResponse.json({ ok: true });
}
