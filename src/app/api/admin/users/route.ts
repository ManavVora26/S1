import { NextRequest } from "next/server";
import type { UserRole } from "@prisma/client";
import { requireApiUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { fail, ok } from "@/lib/http/response";

export async function GET(request: NextRequest) {
  try {
    await requireApiUser(["ADMIN"]);
    const role = request.nextUrl.searchParams.get("role")?.trim() as UserRole | undefined;
    const q = request.nextUrl.searchParams.get("q")?.trim();

    const users = await prisma.user.findMany({
      where: {
        ...(role ? { role } : {}),
        ...(q
          ? {
              OR: [
                { name: { contains: q, mode: "insensitive" } },
                { email: { contains: q, mode: "insensitive" } },
                { phone: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        preferredLanguage: true,
        isActive: true,
        createdAt: true,
        _count: { select: { ordersAsCustomer: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return ok({ users });
  } catch (err) {
    return fail(err);
  }
}
