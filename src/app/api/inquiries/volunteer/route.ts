import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { notifyStaffInquiry } from "@/lib/send-inquiry-email";

const schema = z.object({
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  email: z.string().trim().email(),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  locality: z.string().trim().min(1).max(120),
  engagementAreas: z.array(z.string().min(1)).min(1).max(6),
  experience: z.string().trim().min(5).max(2000),
  availability: z.string().trim().min(3).max(500),
  motivation: z.string().trim().min(10).max(2000),
  privacyAccepted: z.literal(true),
  website: z.string().max(0).optional(),
});

export async function POST(req: Request) {
  const ip = clientIp(req);
  const rl = rateLimit(`vol:${ip}`, 5);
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
    const row = await prisma.volunteerApplication.create({
      data: {
        firstName: d.firstName,
        lastName: d.lastName,
        email: d.email.toLowerCase(),
        phone: d.phone?.trim() || null,
        locality: d.locality,
        engagementAreas: d.engagementAreas,
        experience: d.experience,
        availability: d.availability,
        motivation: d.motivation,
        privacyAccepted: true,
      },
    });
    await notifyStaffInquiry({
      subject: "Candidature bénévole — Fondation Hassen Jiagoo",
      kind: "volunteer",
      referenceId: row.id,
    });
    return NextResponse.json({ ok: true, id: row.id });
  } catch {
    return NextResponse.json({ error: "Enregistrement impossible. Réessayez dans un instant." }, { status: 500 });
  }
}
