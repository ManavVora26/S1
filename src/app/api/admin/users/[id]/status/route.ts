import { NextRequest } from "next/server";
import { requireApiUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { adminUserStatusSchema } from "@/lib/validation/schemas";
import { AppError, fail, ok } from "@/lib/http/response";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireApiUser(["ADMIN"]);
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = adminUserStatusSchema.safeParse(body);

    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", "Invalid user status payload.", 400);
    }

    if (id === admin.id && !parsed.data.isActive) {
      throw new AppError("CANNOT_DISABLE_SELF", "Admin cannot deactivate their own active account.", 400);
    }

    const updated = await prisma.$transaction(async (tx) => {
      const u = await tx.user.update({
        where: { id },
        data: { isActive: parsed.data.isActive },
        select: { id: true, name: true, email: true, role: true, isActive: true },
      });

      await tx.auditLog.create({
        data: {
          actorUserId: admin.id,
          action: parsed.data.isActive ? "USER_ACTIVATED" : "USER_DEACTIVATED",
          entityType: "USER",
          entityId: id,
          metadata: { reason: parsed.data.reason || "Updated from Admin Portal" },
        },
      });

      return u;
    });

    return ok({ user: updated });
  } catch (err) {
    return fail(err);
  }
}
