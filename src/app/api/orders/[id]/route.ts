import { NextRequest } from "next/server";
import { requireApiUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { AppError, fail, ok } from "@/lib/http/response";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireApiUser();
    const { id } = await context.params;

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        customer: { select: { id: true, name: true, phone: true, email: true } },
        shop: {
          select: {
            id: true,
            name: true,
            slug: true,
            address: true,
            city: true,
            phone: true,
            merchant: { select: { userId: true } },
          },
        },
        deliveryPartner: {
          select: {
            id: true,
            userId: true,
            vehicleType: true,
            vehicleNumber: true,
            user: { select: { name: true, phone: true } },
          },
        },
        items: true,
        statusHistory: {
          orderBy: { createdAt: "asc" },
          include: { changedBy: { select: { name: true, role: true } } },
        },
        delivery: true,
        payments: { orderBy: { createdAt: "desc" } },
      },
    });

    if (!order) {
      throw new AppError("ORDER_NOT_FOUND", "Order not found.", 404);
    }

    const isCustomerOwner = user.role === "CUSTOMER" && order.customerId === user.id;
    const isMerchantOwner = user.role === "MERCHANT" && order.shop.merchant.userId === user.id;
    const isAssignedPartner =
      user.role === "DELIVERY_PARTNER" &&
      (order.deliveryPartner?.userId === user.id || order.orderStatus === "READY_FOR_PICKUP");
    const isAdmin = user.role === "ADMIN";

    if (!isCustomerOwner && !isMerchantOwner && !isAssignedPartner && !isAdmin) {
      throw new AppError("FORBIDDEN", "You do not have permission to view this order.", 403);
    }

    // Never expose the customer's secret 4-digit delivery confirmation code to non-customers
    const sanitizedOrder = isCustomerOwner
      ? order
      : { ...order, deliveryCode: undefined };

    return ok({ order: sanitizedOrder });
  } catch (err) {
    return fail(err);
  }
}
