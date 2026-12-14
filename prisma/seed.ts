import { PrismaClient } from "@prisma/client";
import { seedDemoDatabase } from "../src/lib/db/seed-data";

const prisma = new PrismaClient();

async function main() {
  const result = await seedDemoDatabase(prisma);
  console.log("Seeded Gen-Vyapar demo database:", result);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
