import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { notifyStaffInquiry } from "@/lib/send-inquiry-email";

const schema = z.object({
  organization: z.string().trim().min(1).max(160),
  contactName: z.string().trim().min(1).max(120),
  email: z.string().trim().email(),
  partnershipTypes: z.array(z.string().min(1)).min(1).max(5),
  message: z.string().trim().min(10).max(2000),
  privacyAccepted: z.literal(true),
  website: z.string().max(0).optional(),
});

export async function POST(req: Request) {
  const ip = clientIp(req);
  const rl = rateLimit(`partner:${ip}`, 5);
  if (!rl.ok) {
    return NextResponse.json({ error: "Trop de demandes. Réessayez plus tard." }, { status: 429 });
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
    const row = await prisma.partnershipInquiry.create({
      data: {
        organization: d.organization,
        contactName: d.contactName,
        email: d.email.toLowerCase(),
        partnershipTypes: d.partnershipTypes,
        message: d.message,
        privacyAccepted: true,
      },
    });
    await notifyStaffInquiry({
      subject: "Demande de partenariat — Fondation Hassen Jiagoo",
      kind: "partner",
      referenceId: row.id,
    });
    return NextResponse.json({ ok: true, id: row.id });
  } catch {
    return NextResponse.json({ error: "Enregistrement impossible. Réessayez dans un instant." }, { status: 500 });
  }
}
