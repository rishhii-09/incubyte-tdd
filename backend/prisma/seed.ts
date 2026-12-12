import "dotenv/config";
import { hash } from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const passwordHash = await hash("Admin@123", 10);

  await prisma.user.upsert({
    where: { email: "admin@incubyte.com" },
    update: {
      name: "Admin",
      passwordHash,
      role: "ADMIN"
    },
    create: {
      name: "Admin",
      email: "admin@incubyte.com",
      passwordHash,
      role: "ADMIN"
    }
  });
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
