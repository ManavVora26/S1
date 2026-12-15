import { PrismaClient } from "@prisma/client";
import { seedDemoDatabase } from "../src/lib/db/seed-data";
import { isDemoMode } from "../src/lib/config/demo";

/**
 * Safe first-run setup for hosted environments: seeds the demo shop and the four
 * role accounts ONLY when the database has no users. Never wipes existing data.
 */
async function main() {
  const prisma = new PrismaClient();
  try {
    const users = await prisma.user.count();
    if (users > 0) {
      console.log(`Bootstrap skipped: database already has ${users} users.`);
      return;
    }
    const required = ["CUSTOMER", "MERCHANT", "DELIVERY", "ADMIN"].map((r) => `SEED_PASSWORD_${r}`);
    const missing = required.filter((k) => !process.env[k]);
    if (process.env.NODE_ENV === "production" && !isDemoMode() && missing.length) {
      throw new Error(`Refusing to seed with default passwords in production. Set: ${missing.join(", ")}`);
    }
    const result = await seedDemoDatabase(prisma);
    console.log("Bootstrap seeded:", result);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error("Bootstrap failed:", e);
  process.exit(1);
});
