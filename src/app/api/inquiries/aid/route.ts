import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { notifyStaffInquiry } from "@/lib/send-inquiry-email";

const schema = z
  .object({
    requesterProfile: z.enum(["parent", "etudiant_majeur"]),
    contactFirstName: z.string().trim().min(1).max(80),
    contactLastName: z.string().trim().min(1).max(80),
    email: z.string().trim().email().optional().or(z.literal("")),
    phone: z.string().trim().max(40).optional().or(z.literal("")),
    preferredContact: z.enum(["email", "telephone"]),
    locality: z.string().trim().min(1).max(120),
    beneficiaryAge: z.string().trim().min(1).max(40),
    schoolLevel: z.string().trim().min(1).max(80),
    aidTypes: z.array(z.string().min(1)).min(1).max(5),
    needDescription: z.string().trim().min(10).max(2000),
    privacyAccepted: z.literal(true),
    website: z.string().max(0).optional(), // honeypot
  })
  .superRefine((d, ctx) => {
    const email = d.email?.trim();
    const phone = d.phone?.trim();
    if (!email && !phone) {
      ctx.addIssue({ code: "custom", message: "Indiquez un e-mail ou un téléphone.", path: ["email"] });
    }
    if (d.preferredContact === "email" && !email) {
      ctx.addIssue({ code: "custom", message: "E-mail requis pour ce moyen préféré.", path: ["email"] });
    }
    if (d.preferredContact === "telephone" && !phone) {
      ctx.addIssue({ code: "custom", message: "Téléphone requis pour ce moyen préféré.", path: ["phone"] });
    }
  });

export async function POST(req: Request) {
  const ip = clientIp(req);
  const rl = rateLimit(`aid:${ip}`, 5);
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
  if (parsed.data.website) {
    return NextResponse.json({ ok: true });
  }

  const d = parsed.data;
  try {
    const row = await prisma.aidRequest.create({
      data: {
        requesterProfile: d.requesterProfile,
        contactFirstName: d.contactFirstName,
        contactLastName: d.contactLastName,
        email: d.email?.trim() || null,
        phone: d.phone?.trim() || null,
        preferredContact: d.preferredContact,
        locality: d.locality,
        beneficiaryAge: d.beneficiaryAge,
        schoolLevel: d.schoolLevel,
        aidTypes: d.aidTypes,
        needDescription: d.needDescription,
        privacyAccepted: true,
      },
    });
    await notifyStaffInquiry({
      subject: "Nouvelle demande d’aide — Fondation Hassen Jiagoo",
      kind: "aid",
      referenceId: row.id,
    });
    return NextResponse.json({ ok: true, id: row.id });
  } catch (e) {
    console.error("[aid] persist failed", e instanceof Error ? e.name : "error");
    return NextResponse.json({ error: "Enregistrement impossible. Réessayez dans un instant." }, { status: 500 });
  }
}
