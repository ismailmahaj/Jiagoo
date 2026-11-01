import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { notifyStaffInquiry } from "@/lib/send-inquiry-email";

const schema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email(),
  subject: z.string().trim().max(160).optional().or(z.literal("")),
  message: z.string().trim().min(10).max(2000),
  privacyAccepted: z.literal(true),
  website: z.string().max(0).optional(),
});

export async function POST(req: Request) {
  const ip = clientIp(req);
  const rl = rateLimit(`contact:${ip}`, 8);
  if (!rl.ok) {
    return NextResponse.json({ error: "Trop de messages. Réessayez plus tard." }, { status: 429 });
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Vérifiez les champs indiqués.", fields: parsed.error.flatten().fieldErrors }, { status: 400 });
  }
  if (parsed.data.website) return NextResponse.json({ ok: true });

  const d = parsed.data;
  try {
    const row = await prisma.contactMessage.create({
      data: {
        name: d.name,
        email: d.email.toLowerCase(),
        subject: d.subject?.trim() || null,
        message: d.message,
        privacyAccepted: true,
      },
    });
    await notifyStaffInquiry({
      subject: "Message contact — Fondation Hassen Jiagoo",
      kind: "contact",
      referenceId: row.id,
    });
    return NextResponse.json({ ok: true, id: row.id });
  } catch {
    return NextResponse.json({ error: "Envoi impossible. Réessayez dans un instant." }, { status: 500 });
  }
}
