import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { UserRole, Language } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

export const SESSION_COOKIE_NAME = "gv_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  sub: string;
  role: UserRole;
  email: string;
}

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  preferredLanguage: Language;
  isActive: boolean;
}

function getAuthSecretBytes(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("AUTH_SECRET environment variable must be set in production.");
    }
    return new TextEncoder().encode("gen-vyapar-local-dev-secret-change-in-production");
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ role: payload.role, email: payload.email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getAuthSecretBytes());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getAuthSecretBytes());
    if (!payload.sub || !payload.role || !payload.email) {
      return null;
    }
    return {
      sub: String(payload.sub),
      role: payload.role as UserRole,
      email: String(payload.email),
    };
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<AuthenticatedUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifySessionToken(token);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      preferredLanguage: true,
      isActive: true,
    },
  });

  if (!user || !user.isActive) {
    return null;
  }

  return user;
}

export function getDefaultHomeForRole(role: UserRole): string {
  switch (role) {
    case "CUSTOMER":
      return "/customer";
    case "MERCHANT":
      return "/merchant";
    case "DELIVERY_PARTNER":
      return "/delivery";
    case "ADMIN":
      return "/admin";
    default:
      return "/";
  }
}
