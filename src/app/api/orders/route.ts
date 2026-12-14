import { NextRequest } from "next/server";
import { requireApiUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { createOrderSchema } from "@/lib/validation/schemas";
import { AppError, fail, ok } from "@/lib/http/response";
import { createOrderFromCart } from "@/services/order.service";

export async function GET(request: NextRequest) {
  try {
    const user = await requireApiUser(["CUSTOMER"]);
    const page = Math.max(1, Number(request.nextUrl.searchParams.get("page") || "1"));
    const limit = Math.min(30, Math.max(1, Number(request.nextUrl.searchParams.get("limit") || "15")));

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where: { customerId: user.id },
        include: {
          shop: { select: { id: true, name: true, slug: true, phone: true } },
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
      prisma.order.count({ where: { customerId: user.id } }),
    ]);

    return ok({
      orders,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    return fail(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireApiUser(["CUSTOMER"]);
    const body = await request.json().catch(() => null);
    const idempotencyHeader = request.headers.get("idempotency-key") || undefined;

    const parsed = createOrderSchema.safeParse({
      ...(body && typeof body === "object" ? body : {}),
      idempotencyKey: body?.idempotencyKey || idempotencyHeader,
    });

    if (!parsed.success) {
      throw new AppError(
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message || "Please check your checkout details.",
        400,
        parsed.error.flatten()
      );
    }

    const order = await createOrderFromCart({
      customerId: user.id,
      ...parsed.data,
    });

    return ok({ order }, 201);
  } catch (err) {
    return fail(err);
  }
}
