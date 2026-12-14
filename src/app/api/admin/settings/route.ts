import { NextRequest } from "next/server";
import { z } from "zod";
import { requireApiUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { AppError, fail, ok } from "@/lib/http/response";

const settingsSchema = z.object({
  baseDeliveryFeeRupees: z.coerce.number().min(0).max(500),
  defaultMinimumOrderRupees: z.coerce.number().min(0).max(5000),
  freeDeliveryThresholdRupees: z.coerce.number().min(0).max(10000),
});

export async function GET() {
  try {
    await requireApiUser(["ADMIN"]);
    const settings = await prisma.platformSetting.findMany({ orderBy: { key: "asc" } });
    return ok({ settings });
  } catch (err) {
    return fail(err);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const admin = await requireApiUser(["ADMIN"]);
    const body = await request.json().catch(() => null);
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", "Invalid platform pricing settings.", 400);
    }

    const value = {
      baseDeliveryFeePaise: Math.round(parsed.data.baseDeliveryFeeRupees * 100),
      defaultMinimumOrderPaise: Math.round(parsed.data.defaultMinimumOrderRupees * 100),
      freeDeliveryThresholdPaise: Math.round(parsed.data.freeDeliveryThresholdRupees * 100),
      demoNotice: "Updated from Admin Platform Settings.",
    };

    const setting = await prisma.$transaction(async (tx) => {
      const s = await tx.platformSetting.upsert({
        where: { key: "delivery_pricing" },
        update: { value },
        create: {
          key: "delivery_pricing",
          value,
          description: "Configurable demo delivery fee and free-delivery threshold",
        },
      });

      await tx.auditLog.create({
        data: {
          actorUserId: admin.id,
          action: "PLATFORM_PRICING_UPDATED",
          entityType: "PLATFORM_SETTING",
          entityId: "delivery_pricing",
          metadata: value,
        },
      });

      return s;
    });

    return ok({ setting });
  } catch (err) {
    return fail(err);
  }
}
