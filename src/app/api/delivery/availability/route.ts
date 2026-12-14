import { NextRequest } from "next/server";
import { z } from "zod";
import { requireApiUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { AppError, fail, ok } from "@/lib/http/response";

const schema = z.object({ isOnline: z.boolean() });

export async function PATCH(request: NextRequest) {
  try {
    const user = await requireApiUser(["DELIVERY_PARTNER"]);
    const body = await request.json().catch(() => null);
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", "isOnline boolean required.", 400);
    }

    const updated = await prisma.deliveryPartner.update({
      where: { userId: user.id },
      data: { isOnline: parsed.data.isOnline },
    });

    return ok({ partner: updated });
  } catch (err) {
    return fail(err);
  }
}
