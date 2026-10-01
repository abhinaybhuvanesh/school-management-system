import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import argon2 from "argon2";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await argon2.hash("Admin@12345");

  await prisma.user.upsert({
    where: {
      email: "admin@school.com"
    },
    update: {},
    create: {
      email: "admin@school.com",
      password: passwordHash,
      role: "SUPER_ADMIN"
    }
  });

  console.log("Admin user created");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });