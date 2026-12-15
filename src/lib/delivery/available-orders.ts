import type { Prisma } from "@prisma/client";

/**
 * Orders that no rider has accepted yet. Riders may see pickup details and
 * the drop-off *area* (city + pincode) only. Full address, customer identity
 * and notes become visible after the rider accepts the order.
 */
export const availableOrderSelect = {
  id: true,
  orderNumber: true,
  orderStatus: true,
  deliveryType: true,
  scheduledDate: true,
  scheduledSlot: true,
  deliveryFeePaise: true,
  totalPaise: true,
  paymentMethod: true,
  createdAt: true,
  addressSnapshot: true,
  shop: {
    select: {
      id: true,
      name: true,
      address: true,
      city: true,
      pincode: true,
      phone: true,
    },
  },
  items: { select: { id: true, productNameSnapshot: true, quantity: true } },
} satisfies Prisma.OrderSelect;

export const availableOrderWhere = {
  orderStatus: "READY_FOR_PICKUP",
  deliveryPartnerId: null,
} satisfies Prisma.OrderWhereInput;

type AvailableRow = Prisma.OrderGetPayload<{ select: typeof availableOrderSelect }>;

export function toAvailableOrderView(order: AvailableRow) {
  const snap = (order.addressSnapshot ?? {}) as Record<string, string>;
  return {
    ...order,
    addressSnapshot: { city: snap.city, pincode: snap.pincode } as Record<string, string>,
  };
}
