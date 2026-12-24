import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const SUBJECTS = [
  "Matematik",
  "Kreyòl Ayisyen",
  "Franse",
  "Anglè",
  "Biyoloji",
  "Chimi",
  "Fizik",
  "Istwa",
  "Jewografi",
  "Enfòmatik",
  "Lekti ak Ekriti",
  "Konesans Jeneral",
];

// Public sample video (CC0) used only to demonstrate the Guided Lesson Player.
const SAMPLE_VIDEO =
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword) {
    throw new Error(
      "ADMIN_EMAIL and ADMIN_PASSWORD must be set (see .env) to seed the owner account.",
    );
  }

  const passwordHash = await bcrypt.hash(adminPassword, 10);
  await prisma.user.upsert({
    where: { email: adminEmail.toLowerCase() },
    create: {
      name: "Mèt Lekòl la",
      email: adminEmail.toLowerCase(),
      passwordHash,
      role: "ADMIN",
      status: "VERIFIED",
      studentNumber: "SL-000000",
    },
    update: { passwordHash, role: "ADMIN", status: "VERIFIED" },
  });
  console.log(`Admin ready: ${adminEmail}`);

  const existing = await prisma.lesson.count();
  if (existing === 0) {
    for (const subject of SUBJECTS) {
      const isSample = subject === "Lekti ak Ekriti";
      await prisma.lesson.create({
        data: {
          subject,
          title: isSample
            ? "Premye leson: Vokèl yo (a, e, i, o, ou)"
            : `Premye leson ${subject}`,
          level: 1,
          videoUrl: isSample ? SAMPLE_VIDEO : null,
          content: isSample
            ? "Byenveni nan premye leson Lekti ak Ekriti a.\n\nNan leson sa a, w ap aprann senk vokèl Kreyòl Ayisyen yo: a, e, i, o, ou. Gade videyo a, koute son yo, epi repete yo byen fò.\n\nEgzanp: a tankou nan «anana», e tankou nan «ze», i tankou nan «diri», o tankou nan «zoranj», ou tankou nan «kou».\n\nLè w fini, make leson an kòm fini sou tablo w la."
            : `Sa a se premye leson ${subject} nan San Limit. Kontni konplè a ap vini nan faz kap vini an.`,
        },
      });
    }
    console.log(`Seeded ${SUBJECTS.length} sample lessons.`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
