import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db/prisma";
import { loginSchema } from "@/lib/validation/schemas";
import { AppError, fail, ok } from "@/lib/http/response";
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  getDefaultHomeForRole,
  signSessionToken,
} from "@/lib/auth/session";
import { checkRateLimit } from "@/lib/auth/rate-limit";

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      throw new AppError(
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message || "Invalid email or password format.",
        400
      );
    }

    const email = parsed.data.email.toLowerCase();
    const rate = checkRateLimit(`login:${ip}:${email}`, 25, 5 * 60 * 1000);
    if (!rate.allowed) {
      throw new AppError(
        "RATE_LIMITED",
        "Too many login attempts. Please wait a few minutes and try again.",
        429
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        passwordHash: true,
        role: true,
        preferredLanguage: true,
        isActive: true,
      },
    });

    if (!user) {
      throw new AppError("INVALID_CREDENTIALS", "Invalid email or password.", 401);
    }

    if (!user.isActive) {
      throw new AppError(
        "ACCOUNT_DISABLED",
        "This account has been deactivated by platform administration.",
        403
      );
    }

    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) {
      throw new AppError("INVALID_CREDENTIALS", "Invalid email or password.", 401);
    }

    const token = await signSessionToken({
      sub: user.id,
      role: user.role,
      email: user.email,
    });

    const response = ok({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        preferredLanguage: user.preferredLanguage,
      },
      redirectTo: getDefaultHomeForRole(user.role),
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
