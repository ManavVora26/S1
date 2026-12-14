import { NextRequest } from "next/server";
import type { OrderStatus } from "@prisma/client";
import { requireApiUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { fail, ok } from "@/lib/http/response";
import { getMerchantAndPrimaryShop } from "@/services/merchant.service";

export async function GET(request: NextRequest) {
  try {
    const user = await requireApiUser(["MERCHANT"]);
    const { shop } = await getMerchantAndPrimaryShop(user.id);

    const status = request.nextUrl.searchParams.get("status")?.trim() as OrderStatus | undefined;
    const q = request.nextUrl.searchParams.get("q")?.trim();
    const page = Math.max(1, Number(request.nextUrl.searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, Number(request.nextUrl.searchParams.get("limit") || "20")));

    const where = {
      shopId: shop.id,
      ...(status ? { orderStatus: status } : {}),
      ...(q
        ? {
            OR: [
              { orderNumber: { contains: q, mode: "insensitive" as const } },
              { customer: { name: { contains: q, mode: "insensitive" as const } } },
            ],
          }
        : {}),
    };

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          customer: { select: { name: true, phone: true } },
          items: true,
          deliveryPartner: {
            select: {
              vehicleType: true,
              vehicleNumber: true,
              user: { select: { name: true, phone: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.order.count({ where }),
    ]);

    return ok({
      orders: orders.map((o) => ({ ...o, deliveryCode: undefined })),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    return fail(err);
  }
}
