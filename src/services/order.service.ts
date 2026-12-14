import crypto from "crypto";
import type { OrderStatus, PaymentMethod, UserRole } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { AppError } from "@/lib/http/response";
import { calculateOrderQuote } from "@/lib/pricing/calculator";
import { canRolePerformTransition } from "@/lib/order-engine/state-machine";

export interface CreateOrderInput {
  customerId: string;
  addressId?: string;
  recipientName?: string;
  phone?: string;
  addressLine1?: string;
  landmark?: string;
  city?: string;
  pincode?: string;
  deliveryType: "IMMEDIATE" | "SCHEDULED";
  scheduledDate?: string;
  scheduledSlot?: string;
  paymentMethod: PaymentMethod;
  simulatePaymentOutcome?: "SUCCESS" | "FAILURE";
  customerNote?: string;
  idempotencyKey?: string;
}

function generateOrderNumber(): string {
  const rand = crypto.randomInt(1000, 9999);
  const stamp = Date.now().toString().slice(-4);
  return `GV-${new Date().getFullYear()}-${stamp}${rand}`;
}

function generateDeliveryCode(): string {
  return String(crypto.randomInt(1000, 9999));
}

export async function createOrderFromCart(input: CreateOrderInput) {
  if (input.idempotencyKey) {
    const existing = await prisma.order.findUnique({
      where: { idempotencyKey: input.idempotencyKey },
      include: { items: true, payments: true },
    });
    if (existing && existing.customerId === input.customerId) {
      return existing;
    }
  }

  // Simulated online/UPI payment failure check BEFORE modifying stock or clearing cart
  if (
    (input.paymentMethod === "DEMO_UPI" || input.paymentMethod === "DEMO_ONLINE") &&
    input.simulatePaymentOutcome === "FAILURE"
  ) {
    throw new AppError(
      "DEMO_PAYMENT_FAILED",
      "Simulated demo payment failed. Your cart was preserved — please retry or choose Cash on Delivery.",
      402
    );
  }

  return prisma.$transaction(async (tx) => {
    const cart = await tx.cart.findUnique({
      where: { customerId: input.customerId },
      include: {
        shop: {
          include: {
            merchant: true,
          },
        },
        items: {
          include: {
            product: {
              include: { inventory: true },
            },
          },
        },
      },
    });

    if (!cart || cart.items.length === 0 || !cart.shop) {
      throw new AppError("EMPTY_CART", "Your cart is empty. Add items before checking out.", 400);
    }

    const shop = cart.shop;
    if (!shop.isActive || shop.approvalStatus !== "APPROVED") {
      throw new AppError("SHOP_UNAVAILABLE", "This shop is not accepting orders right now.", 400);
    }
    if (!shop.deliveryAvailable) {
      throw new AppError("DELIVERY_UNAVAILABLE", "Delivery is currently paused for this shop.", 400);
    }
    if (input.deliveryType === "IMMEDIATE" && !shop.isOpen) {
      throw new AppError(
        "SHOP_CLOSED",
        `${shop.name} is currently closed for immediate delivery. Please select scheduled delivery or try later.`,
        400
      );
    }
    if (input.deliveryType === "SCHEDULED") {
      if (!shop.scheduledDeliveryAvailable) {
        throw new AppError("SCHEDULED_UNAVAILABLE", "Scheduled delivery is disabled for this shop.", 400);
      }
      const todayIso = new Date().toISOString().slice(0, 10);
      if (!input.scheduledDate || input.scheduledDate < todayIso) {
        throw new AppError("INVALID_SCHEDULE_DATE", "Scheduled date cannot be in the past.", 400);
      }
    }

    // Resolve address snapshot
    let resolvedAddressId: string | null = null;
    let addressSnapshot: Record<string, unknown>;

    if (input.addressId) {
      const savedAddress = await tx.address.findFirst({
        where: { id: input.addressId, userId: input.customerId },
      });
      if (!savedAddress) {
        throw new AppError("ADDRESS_NOT_FOUND", "Selected delivery address was not found.", 404);
      }
      resolvedAddressId = savedAddress.id;
      addressSnapshot = {
        label: savedAddress.label,
        recipientName: savedAddress.recipientName,
        phone: savedAddress.phone,
        addressLine1: savedAddress.addressLine1,
        landmark: savedAddress.landmark,
        city: savedAddress.city,
        state: savedAddress.state,
        pincode: savedAddress.pincode,
      };
    } else {
      addressSnapshot = {
        label: "Delivery Address",
        recipientName: input.recipientName,
        phone: input.phone,
        addressLine1: input.addressLine1,
        landmark: input.landmark ?? "",
        city: input.city ?? "Surendranagar",
        state: "Gujarat",
        pincode: input.pincode,
      };
    }

    // Validate & atomically decrement stock per item
    const quoteLines: { unitPricePaise: number; quantity: number }[] = [];

    for (const item of cart.items) {
      const p = item.product;
      if (!p.isActive || !p.isAvailable) {
        throw new AppError(
          "PRODUCT_UNAVAILABLE",
          `${p.name} is no longer available. Please remove it from your cart.`,
          400
        );
      }

      const updated = await tx.product.updateMany({
        where: {
          id: p.id,
          isActive: true,
          isAvailable: true,
          stock: { gte: item.quantity },
        },
        data: {
          stock: { decrement: item.quantity },
        },
      });

      if (updated.count === 0) {
        throw new AppError(
          "INSUFFICIENT_STOCK",
          `Insufficient stock for ${p.name}. Available: ${p.stock}.`,
          400
        );
      }

      const nextStock = p.stock - item.quantity;
      if (nextStock === 0) {
        await tx.product.update({
          where: { id: p.id },
          data: { isAvailable: false },
        });
      }

      if (p.inventory) {
        await tx.inventory.update({
          where: { id: p.inventory.id },
          data: {
            quantityAvailable: nextStock,
            movements: {
              create: {
                change: -item.quantity,
                reason: "ORDER_CHECKOUT_RESERVATION",
              },
            },
          },
        });
      }

      quoteLines.push({
        unitPricePaise: p.pricePaise,
        quantity: item.quantity,
      });
    }

    // Server-side pricing calculation (never trust browser totals)
    const quote = calculateOrderQuote(quoteLines, {
      minimumOrderPaise: shop.minimumOrderPaise,
      deliveryFeePaise: shop.deliveryFeePaise,
      freeDeliveryThresholdPaise: shop.freeDeliveryThresholdPaise,
    });

    if (!quote.meetsMinimumOrder) {
      throw new AppError(
        "MINIMUM_ORDER_NOT_MET",
        `Minimum order for ${shop.name} is ₹${(shop.minimumOrderPaise / 100).toFixed(0)}.`,
        400
      );
    }

    const paymentStatus =
      input.paymentMethod === "COD" ? "CASH_ON_DELIVERY" : "PAID";

    const order = await tx.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        customerId: input.customerId,
        shopId: shop.id,
        deliveryAddressId: resolvedAddressId,
        addressSnapshot: addressSnapshot as object,
        shopSnapshot: {
          id: shop.id,
          name: shop.name,
          slug: shop.slug,
          address: shop.address,
          city: shop.city,
          pincode: shop.pincode,
          phone: shop.phone,
        },
        subtotalPaise: quote.subtotalPaise,
        deliveryFeePaise: quote.deliveryFeePaise,
        discountPaise: quote.discountPaise,
        totalPaise: quote.totalPaise,
        paymentMethod: input.paymentMethod,
        paymentStatus,
        orderStatus: "PENDING",
        deliveryType: input.deliveryType,
        scheduledDate: input.deliveryType === "SCHEDULED" ? input.scheduledDate : null,
        scheduledSlot: input.deliveryType === "SCHEDULED" ? input.scheduledSlot : null,
        deliveryCode: generateDeliveryCode(),
        customerNote: input.customerNote || null,
        idempotencyKey: input.idempotencyKey || null,
        items: {
          create: cart.items.map((item) => ({
            productId: item.productId,
            productNameSnapshot: item.product.name,
            productImageSnapshot: item.product.image,
            unitSnapshot: item.product.unit,
            unitPricePaise: item.product.pricePaise,
            quantity: item.quantity,
            lineTotalPaise: item.product.pricePaise * item.quantity,
          })),
        },
        statusHistory: {
          create: {
            previousStatus: null,
            newStatus: "PENDING",
            changedByUserId: input.customerId,
            reason: "Order placed by customer",
          },
        },
        payments: {
          create: {
            amountPaise: quote.totalPaise,
            method: input.paymentMethod,
            status: paymentStatus,
            transactionReference: `DEMO-${input.paymentMethod}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
            isDemo: true,
          },
        },
      },
      include: {
        items: true,
        payments: true,
      },
    });

    // Clear cart
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    await tx.cart.update({ where: { id: cart.id }, data: { shopId: null } });

    // Notify merchant
    await tx.notification.create({
      data: {
        userId: shop.merchant.userId,
        title: `New Order ${order.orderNumber}`,
        message: `Received a ₹${(order.totalPaise / 100).toFixed(0)} ${order.deliveryType.toLowerCase()} order.`,
        type: "ORDER_NEW",
        referenceId: order.orderNumber,
      },
    });

    return order;
  });
}

export async function transitionOrderStatus(params: {
  orderId: string;
  actorUserId: string;
  actorRole: UserRole;
  targetStatus: OrderStatus;
  reason?: string;
}) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: params.orderId },
      include: {
        shop: { include: { merchant: true } },
        items: true,
        payments: true,
      },
    });

    if (!order) {
      throw new AppError("ORDER_NOT_FOUND", "Order not found.", 404);
    }

    // Resource ownership check
    if (params.actorRole === "CUSTOMER" && order.customerId !== params.actorUserId) {
      throw new AppError("FORBIDDEN", "You do not have access to this order.", 403);
    }
    if (params.actorRole === "MERCHANT" && order.shop.merchant.userId !== params.actorUserId) {
      throw new AppError("FORBIDDEN", "You do not own the shop for this order.", 403);
    }

    const permission = canRolePerformTransition(
      params.actorRole,
      order.orderStatus,
      params.targetStatus
    );

    if (!permission.allowed) {
      throw new AppError("INVALID_TRANSITION", permission.reason ?? "Invalid order transition.", 400);
    }

    if (params.targetStatus === "REJECTED" && (!params.reason || params.reason.trim().length < 3)) {
      throw new AppError("REASON_REQUIRED", "Please provide a reason for rejecting this order.", 400);
    }

    // If order is rejected or cancelled, release reserved stock back cleanly
    if (params.targetStatus === "REJECTED" || params.targetStatus === "CANCELLED") {
      for (const item of order.items) {
        if (item.productId) {
          await tx.product.updateMany({
            where: { id: item.productId },
            data: {
              stock: { increment: item.quantity },
              isAvailable: true,
            },
          });
          const inv = await tx.inventory.findUnique({
            where: { productId: item.productId },
          });
          if (inv) {
            await tx.inventory.update({
              where: { id: inv.id },
              data: {
                quantityAvailable: { increment: item.quantity },
                movements: {
                  create: {
                    change: item.quantity,
                    reason: `ORDER_${params.targetStatus}_STOCK_RESTORE`,
                    referenceId: order.orderNumber,
                  },
                },
              },
            });
          }
        }
      }

      if (order.paymentStatus === "PAID") {
        await tx.payment.updateMany({
          where: { orderId: order.id, status: "PAID" },
          data: { status: "REFUNDED" },
        });
      }
    }

    const nextPaymentStatus =
      (params.targetStatus === "REJECTED" || params.targetStatus === "CANCELLED") &&
      order.paymentStatus === "PAID"
        ? "REFUNDED"
        : order.paymentStatus;

    const updated = await tx.order.update({
      where: { id: order.id },
      data: {
        orderStatus: params.targetStatus,
        paymentStatus: nextPaymentStatus,
        rejectionReason:
          params.targetStatus === "REJECTED" ? params.reason?.trim() : order.rejectionReason,
        statusHistory: {
          create: {
            previousStatus: order.orderStatus,
            newStatus: params.targetStatus,
            changedByUserId: params.actorUserId,
            reason: params.reason?.trim() || null,
          },
        },
      },
      include: {
        items: true,
        statusHistory: { orderBy: { createdAt: "asc" } },
      },
    });

    // Notify customer
    await tx.notification.create({
      data: {
        userId: order.customerId,
        title: `Order ${order.orderNumber} updated`,
        message: `Your order status is now ${params.targetStatus.replace(/_/g, " ")}.`,
        type: "ORDER_STATUS",
        referenceId: order.orderNumber,
      },
    });

    // When ready for pickup, notify online approved delivery partners
    if (params.targetStatus === "READY_FOR_PICKUP") {
      const onlinePartners = await tx.deliveryPartner.findMany({
        where: { isActive: true, verificationStatus: "APPROVED" },
        select: { userId: true },
      });
      if (onlinePartners.length > 0) {
        await tx.notification.createMany({
          data: onlinePartners.map((p) => ({
            userId: p.userId,
            title: `Pickup Ready: ${order.orderNumber}`,
            message: `${order.shop.name} has marked an order ready for pickup.`,
            type: "DELIVERY_AVAILABLE",
            referenceId: order.orderNumber,
          })),
        });
      }
    }

    return updated;
  });
}
