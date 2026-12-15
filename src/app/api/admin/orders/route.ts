import { intParam } from "@/lib/utils/query";
import { NextRequest } from "next/server";
import type { OrderStatus } from "@prisma/client";
import { requireApiUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { fail, ok } from "@/lib/http/response";

export async function GET(request: NextRequest) {
  try {
    await requireApiUser(["ADMIN"]);
    const status = request.nextUrl.searchParams.get("status")?.trim() as OrderStatus | undefined;
    const q = request.nextUrl.searchParams.get("q")?.trim();
    const page = intParam(request.nextUrl.searchParams.get("page"), 1, 1, 100000);
    const limit = intParam(request.nextUrl.searchParams.get("limit"), 25, 1, 50);

    const where = {
      ...(status ? { orderStatus: status } : {}),
      ...(q
        ? {
            OR: [
              { orderNumber: { contains: q, mode: "insensitive" as const } },
              { customer: { name: { contains: q, mode: "insensitive" as const } } },
              { shop: { name: { contains: q, mode: "insensitive" as const } } },
            ],
          }
        : {}),
    };

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          customer: { select: { id: true, name: true, phone: true, email: true } },
          shop: { select: { id: true, name: true, slug: true } },
          deliveryPartner: {
            select: {
              id: true,
              vehicleType: true,
              vehicleNumber: true,
              user: { select: { name: true, phone: true } },
            },
          },
          items: true,
          payments: true,
          statusHistory: {
            orderBy: { createdAt: "asc" },
            include: { changedBy: { select: { name: true, role: true } } },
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
