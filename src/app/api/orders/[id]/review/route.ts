import { NextRequest } from "next/server";
import { z } from "zod";
import { requireApiUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { AppError, fail, ok } from "@/lib/http/response";

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(300).optional(),
});

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireApiUser(["CUSTOMER"]);
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", "Select a rating between 1 and 5.", 400);
    }

    const order = await prisma.order.findUnique({ where: { id } });
    if (!order || order.customerId !== user.id) {
      throw new AppError("ORDER_NOT_FOUND", "Order not found.", 404);
    }
    if (order.orderStatus !== "DELIVERED") {
      throw new AppError("REVIEW_NOT_ALLOWED", "Reviews can be submitted after delivery.", 400);
    }

    const review = await prisma.review.upsert({
      where: { orderId: id },
      update: { rating: parsed.data.rating, comment: parsed.data.comment || null },
      create: {
        orderId: id,
        customerId: user.id,
        shopId: order.shopId,
        rating: parsed.data.rating,
        comment: parsed.data.comment || null,
      },
    });

    return ok({ review }, 201);
  } catch (err) {
    return fail(err);
  }
}
