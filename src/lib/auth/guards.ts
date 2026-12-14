import { redirect } from "next/navigation";
import type { UserRole } from "@prisma/client";
import { getSessionUser, type AuthenticatedUser } from "@/lib/auth/session";
import { AppError } from "@/lib/http/response";

export async function requireApiUser(allowedRoles?: UserRole[]): Promise<AuthenticatedUser> {
  const user = await getSessionUser();
  if (!user) {
    throw new AppError("UNAUTHORIZED", "Authentication required. Please log in.", 401);
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    throw new AppError(
      "FORBIDDEN",
      `Access denied. This action requires ${allowedRoles.join(" or ")} permissions.`,
      403
    );
  }
  return user;
}

export async function requirePageUser(allowedRoles?: UserRole[]): Promise<AuthenticatedUser> {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    redirect(`/unauthorized?required=${allowedRoles.join(",")}&current=${user.role}`);
  }
  return user;
}
