import { prisma } from "@/lib/db/prisma";
import { AppError } from "@/lib/http/response";

async function getVerifiedPartnerByUserId(userId: string) {
  const partner = await prisma.deliveryPartner.findUnique({
    where: { userId },
    include: { user: { select: { name: true, phone: true, isActive: true } } },
  });

  if (!partner || !partner.isActive || !partner.user.isActive) {
    throw new AppError("PARTNER_INACTIVE", "Delivery partner profile is inactive.", 403);
  }
  if (partner.verificationStatus !== "APPROVED") {
    throw new AppError("PARTNER_UNAPPROVED", "Delivery partner verification is pending.", 403);
  }
  return partner;
}

export async function acceptDeliveryOrder(orderId: string, partnerUserId: string) {
  const partner = await getVerifiedPartnerByUserId(partnerUserId);

  if (!partner.isOnline) {
    throw new AppError(
      "PARTNER_OFFLINE",
      "Switch your availability to Online before accepting delivery requests.",
      400
    );
  }

  return prisma.$transaction(async (tx) => {
    const existingActive = await tx.delivery.findFirst({
      where: {
        deliveryPartnerId: partner.id,
        status: { in: ["ASSIGNED", "PICKED_UP", "OUT_FOR_DELIVERY"] },
      },
    });
    if (existingActive) {
      throw new AppError(
        "ACTIVE_DELIVERY_EXISTS",
        "Complete your active delivery before accepting a new request.",
        409
      );
    }

    // Atomic compare-and-set to guarantee only one rider can claim this order
    const claimed = await tx.order.updateMany({
      where: {
        id: orderId,
        orderStatus: "READY_FOR_PICKUP",
        deliveryPartnerId: null,
      },
      data: {
        orderStatus: "DELIVERY_ASSIGNED",
        deliveryPartnerId: partner.id,
      },
    });

    if (claimed.count === 0) {
      throw new AppError(
        "JOB_UNAVAILABLE",
        "This delivery request is no longer available or has already been claimed.",
        409
      );
    }

    const order = await tx.order.findUniqueOrThrow({
      where: { id: orderId },
      include: { shop: { include: { merchant: true } } },
    });

    const delivery = await tx.delivery.create({
      data: {
        orderId: order.id,
        deliveryPartnerId: partner.id,
        status: "ASSIGNED",
        deliveryFeePaise: order.deliveryFeePaise > 0 ? order.deliveryFeePaise : 2500,
        confirmationStatus: "PENDING_CODE",
      },
    });

    await tx.orderStatusHistory.create({
      data: {
        orderId: order.id,
        previousStatus: "READY_FOR_PICKUP",
        newStatus: "DELIVERY_ASSIGNED",
        changedByUserId: partnerUserId,
        reason: `Accepted by ${partner.user.name}`,
      },
    });

    await tx.notification.createMany({
      data: [
        {
          userId: order.customerId,
          title: `Delivery Partner Assigned (${order.orderNumber})`,
          message: `${partner.user.name} (${partner.vehicleType}) will deliver your order.`,
          type: "DELIVERY_ASSIGNED",
          referenceId: order.orderNumber,
        },
        {
          userId: order.shop.merchant.userId,
          title: `Rider Assigned (${order.orderNumber})`,
          message: `${partner.user.name} is on the way to pick up the order.`,
          type: "DELIVERY_ASSIGNED",
          referenceId: order.orderNumber,
        },
      ],
    });

    return { order, delivery };
  });
}

export async function confirmOrderPickup(orderId: string, partnerUserId: string) {
  const partner = await getVerifiedPartnerByUserId(partnerUserId);

  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { delivery: true },
    });

    if (!order) throw new AppError("ORDER_NOT_FOUND", "Order not found.", 404);
    if (order.deliveryPartnerId !== partner.id || !order.delivery) {
      throw new AppError("FORBIDDEN", "You are not assigned to this delivery.", 403);
    }
    if (order.orderStatus !== "DELIVERY_ASSIGNED") {
      throw new AppError("INVALID_STATE", "Order must be in Delivery Assigned state to confirm pickup.", 400);
    }

    const updated = await tx.order.update({
      where: { id: order.id },
      data: {
        orderStatus: "PICKED_UP",
        statusHistory: {
          create: {
            previousStatus: "DELIVERY_ASSIGNED",
            newStatus: "PICKED_UP",
            changedByUserId: partnerUserId,
            reason: "Picked up from shop",
          },
        },
      },
    });

    await tx.delivery.update({
      where: { id: order.delivery.id },
      data: {
        status: "PICKED_UP",
        pickupTime: new Date(),
      },
    });

    await tx.notification.create({
      data: {
        userId: order.customerId,
        title: `Order Picked Up (${order.orderNumber})`,
        message: "Your delivery partner has picked up your items from the store.",
        type: "ORDER_STATUS",
        referenceId: order.orderNumber,
      },
    });

    return updated;
  });
}

export async function startOrderDelivery(orderId: string, partnerUserId: string) {
  const partner = await getVerifiedPartnerByUserId(partnerUserId);

  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { delivery: true },
    });

    if (!order) throw new AppError("ORDER_NOT_FOUND", "Order not found.", 404);
    if (order.deliveryPartnerId !== partner.id || !order.delivery) {
      throw new AppError("FORBIDDEN", "You are not assigned to this delivery.", 403);
    }
    if (order.orderStatus !== "PICKED_UP") {
      throw new AppError("INVALID_STATE", "Confirm shop pickup before starting delivery.", 400);
    }

    const updated = await tx.order.update({
      where: { id: order.id },
      data: {
        orderStatus: "OUT_FOR_DELIVERY",
        statusHistory: {
          create: {
            previousStatus: "PICKED_UP",
            newStatus: "OUT_FOR_DELIVERY",
            changedByUserId: partnerUserId,
            reason: "Partner en route to customer",
          },
        },
      },
    });

    await tx.delivery.update({
      where: { id: order.delivery.id },
      data: {
        status: "OUT_FOR_DELIVERY",
        outForDeliveryAt: new Date(),
      },
    });

    await tx.notification.create({
      data: {
        userId: order.customerId,
        title: `Out for Delivery (${order.orderNumber})`,
        message: "Your order is out for delivery. Share your 4-digit delivery code on arrival.",
        type: "ORDER_STATUS",
        referenceId: order.orderNumber,
      },
    });

    return updated;
  });
}

export async function completeOrderDelivery(
  orderId: string,
  partnerUserId: string,
  deliveryCode: string
) {
  const partner = await getVerifiedPartnerByUserId(partnerUserId);

  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: {
        delivery: true,
        shop: { include: { merchant: true } },
      },
    });

    if (!order) throw new AppError("ORDER_NOT_FOUND", "Order not found.", 404);
    if (order.deliveryPartnerId !== partner.id || !order.delivery) {
      throw new AppError("FORBIDDEN", "You are not assigned to this delivery.", 403);
    }
    if (order.orderStatus === "DELIVERED") {
      throw new AppError("ALREADY_DELIVERED", "This order has already been delivered.", 400);
    }
    if (order.orderStatus !== "OUT_FOR_DELIVERY") {
      throw new AppError(
        "INVALID_STATE",
        "Order must be Out for Delivery (picked up first) before completion.",
        400
      );
    }
    if (order.deliveryCode !== deliveryCode.trim()) {
      throw new AppError(
        "INVALID_DELIVERY_CODE",
        "Incorrect 4-digit confirmation code. Please verify with the customer.",
        400
      );
    }

    const nextPaymentStatus =
      order.paymentMethod === "COD" ? "PAID" : order.paymentStatus;

    const updated = await tx.order.update({
      where: { id: order.id },
      data: {
        orderStatus: "DELIVERED",
        paymentStatus: nextPaymentStatus,
        statusHistory: {
          create: {
            previousStatus: "OUT_FOR_DELIVERY",
            newStatus: "DELIVERED",
            changedByUserId: partnerUserId,
            reason: "Completed with customer delivery confirmation code",
          },
        },
      },
    });

    await tx.delivery.update({
      where: { id: order.delivery.id },
      data: {
        status: "DELIVERED",
        deliveredAt: new Date(),
        confirmationStatus: "VERIFIED_BY_CODE",
      },
    });

    if (order.paymentMethod === "COD") {
      await tx.payment.updateMany({
        where: { orderId: order.id },
        data: { status: "PAID" },
      });
    }

    await tx.notification.createMany({
      data: [
        {
          userId: order.customerId,
          title: `Order Delivered (${order.orderNumber})`,
          message: "Thank you for shopping locally with Neighbourhood Demo Store!",
          type: "ORDER_DELIVERED",
          referenceId: order.orderNumber,
        },
        {
          userId: order.shop.merchant.userId,
          title: `Order Delivered (${order.orderNumber})`,
          message: `Delivered by ${partner.user.name} and verified via customer code.`,
          type: "ORDER_DELIVERED",
          referenceId: order.orderNumber,
        },
      ],
    });

    return updated;
  });
}
