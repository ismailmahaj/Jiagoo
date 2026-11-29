import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const email = process.env.ADMIN_EMAIL || "admin@fondation-jiagoo.org";
const password = process.env.ADMIN_PASSWORD || "Admin123!";

const prisma = new PrismaClient();

try {
  const passwordHash = await hash(password, 12);
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    await prisma.user.update({
      where: { email },
      data: {
        passwordHash,
        role: "ADMIN",
        firstName: existing.firstName || "Admin",
        lastName: existing.lastName || "Fondation",
      },
    });
    console.log("UPDATED", email);
  } else {
    await prisma.user.create({
      data: {
        email,
        passwordHash,
        firstName: "Admin",
        lastName: "Fondation",
        role: "ADMIN",
      },
    });
    console.log("CREATED", email);
  }
  const admins = await prisma.user.findMany({
    where: { role: { in: ["ADMIN", "OWNER"] } },
    select: { email: true, role: true },
  });
  console.log("ADMINS", JSON.stringify(admins));
} catch (e) {
  console.error("ERR", e instanceof Error ? e.message : e);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
