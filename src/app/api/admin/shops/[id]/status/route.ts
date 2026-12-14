import { NextRequest } from "next/server";
import { requireApiUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { adminShopStatusSchema } from "@/lib/validation/schemas";
import { AppError, fail, ok } from "@/lib/http/response";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireApiUser(["ADMIN"]);
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = adminShopStatusSchema.safeParse(body);

    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", "Invalid shop status update.", 400);
    }

    const updated = await prisma.$transaction(async (tx) => {
      const shop = await tx.shop.update({
        where: { id },
        data: {
          ...(parsed.data.approvalStatus !== undefined
            ? { approvalStatus: parsed.data.approvalStatus }
            : {}),
          ...(parsed.data.isActive !== undefined ? { isActive: parsed.data.isActive } : {}),
        },
      });

      if (parsed.data.approvalStatus) {
        await tx.merchant.update({
          where: { id: shop.merchantId },
          data: {
            verificationStatus: parsed.data.approvalStatus,
            approvedAt: parsed.data.approvalStatus === "APPROVED" ? new Date() : null,
          },
        });
      }

      await tx.auditLog.create({
        data: {
          actorUserId: admin.id,
          action: "SHOP_STATUS_UPDATED",
          entityType: "SHOP",
          entityId: id,
          metadata: {
            approvalStatus: parsed.data.approvalStatus,
            isActive: parsed.data.isActive,
            reason: parsed.data.reason || "Updated via Admin Portal",
          },
        },
      });

      return shop;
    });

    return ok({ shop: updated });
  } catch (err) {
    return fail(err);
  }
}
