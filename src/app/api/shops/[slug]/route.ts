import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { AppError, fail, ok } from "@/lib/http/response";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const shop = await prisma.shop.findUnique({
      where: { slug },
      include: {
        products: {
          where: { isActive: true },
          include: { category: true },
          orderBy: [{ isFeatured: "desc" }, { name: "asc" }],
        },
        reviews: {
          orderBy: { createdAt: "desc" },
          take: 10,
          include: { customer: { select: { name: true } } },
        },
      },
    });

    if (!shop || !shop.isActive || shop.approvalStatus !== "APPROVED") {
      throw new AppError("SHOP_NOT_FOUND", "This shop is unavailable or not found.", 404);
    }

    return ok({ shop });
  } catch (err) {
    return fail(err);
  }
}
