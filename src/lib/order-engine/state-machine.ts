import type { OrderStatus, UserRole } from "@prisma/client";

export const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["ACCEPTED", "REJECTED", "CANCELLED"],
  ACCEPTED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY_FOR_PICKUP"],
  READY_FOR_PICKUP: ["DELIVERY_ASSIGNED"],
  DELIVERY_ASSIGNED: ["PICKED_UP"],
  PICKED_UP: ["OUT_FOR_DELIVERY"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  REJECTED: [],
  DELIVERED: [],
  CANCELLED: [],
};

const ACTOR_ALLOWED_TARGETS: Record<UserRole, OrderStatus[]> = {
  CUSTOMER: ["CANCELLED"],
  MERCHANT: ["ACCEPTED", "REJECTED", "PREPARING", "READY_FOR_PICKUP"],
  DELIVERY_PARTNER: ["DELIVERY_ASSIGNED", "PICKED_UP", "OUT_FOR_DELIVERY", "DELIVERED"],
  ADMIN: [], // Admin audits and inspects; cannot silently overwrite completed or active delivery flow
};

export function isValidStatusTransition(from: OrderStatus, to: OrderStatus): boolean {
  const allowed = ORDER_TRANSITIONS[from] ?? [];
  return allowed.includes(to);
}

export function canRolePerformTransition(
  role: UserRole,
  from: OrderStatus,
  to: OrderStatus
): { allowed: boolean; reason?: string } {
  if (!isValidStatusTransition(from, to)) {
    return {
      allowed: false,
      reason: `Cannot transition order from ${from} to ${to}.`,
    };
  }

  const roleTargets = ACTOR_ALLOWED_TARGETS[role] ?? [];
  if (!roleTargets.includes(to)) {
    return {
      allowed: false,
      reason: `Role ${role} is not authorized to set order status to ${to}.`,
    };
  }

  return { allowed: true };
}

export const ORDER_TIMELINE_STEPS: { status: OrderStatus; labelKey: string }[] = [
  { status: "PENDING", labelKey: "PENDING" },
  { status: "ACCEPTED", labelKey: "ACCEPTED" },
  { status: "PREPARING", labelKey: "PREPARING" },
  { status: "READY_FOR_PICKUP", labelKey: "READY_FOR_PICKUP" },
  { status: "DELIVERY_ASSIGNED", labelKey: "DELIVERY_ASSIGNED" },
  { status: "PICKED_UP", labelKey: "PICKED_UP" },
  { status: "OUT_FOR_DELIVERY", labelKey: "OUT_FOR_DELIVERY" },
  { status: "DELIVERED", labelKey: "DELIVERED" },
];
