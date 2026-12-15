import { requireApiUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { seedDemoDatabase } from "@/lib/db/seed-data";
import { AppError, fail, ok } from "@/lib/http/response";
import { isDemoMode } from "@/lib/config/demo";
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  signSessionToken,
} from "@/lib/auth/session";

export async function POST() {
  try {
    if (!isDemoMode()) {
      throw new AppError("NOT_FOUND", "Not found.", 404);
    }
    const admin = await requireApiUser(["ADMIN"]);
    const result = await seedDemoDatabase(prisma, admin.id);

    // Re-issue admin session cookie for the freshly seeded admin record
    const freshAdmin = await prisma.user.findUniqueOrThrow({
      where: { email: "admin@demo.local" },
      select: { id: true, role: true, email: true },
    });

    const token = await signSessionToken({
      sub: freshAdmin.id,
      role: freshAdmin.role,
      email: freshAdmin.email,
    });

    const response = ok({
      reset: true,
      summary: result,
      message: "Demo dataset has been restored to its initial clean state.",
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_MAX_AGE_SECONDS,
    });

    return response;
  } catch (err) {
    return fail(err);
  }
}
