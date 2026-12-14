"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  RefreshCw,
  Truck,
  MapPin,
  KeyRound,
  XCircle,
  Star,
} from "lucide-react";
import { ORDER_TIMELINE_STEPS } from "@/lib/order-engine/state-machine";
import { formatDateTimeIST, formatINR } from "@/lib/utils/format";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";

interface OrderDetailView {
  id: string;
  orderNumber: string;
  orderStatus: string;
  paymentMethod: string;
  paymentStatus: string;
  deliveryType: string;
  scheduledDate: string | null;
  scheduledSlot: string | null;
  deliveryCode?: string;
  subtotalPaise: number;
  deliveryFeePaise: number;
  totalPaise: number;
  customerNote: string | null;
  rejectionReason: string | null;
  createdAt: string;
  addressSnapshot: {
    recipientName?: string;
    phone?: string;
    addressLine1?: string;
    landmark?: string;
    city?: string;
    pincode?: string;
  };
  shop: {
    id: string;
    name: string;
    slug: string;
    address: string;
    city: string;
    phone: string;
  };
  deliveryPartner: {
    vehicleType: string;
    vehicleNumber: string | null;
    user: { name: string; phone: string };
  } | null;
  items: {
    id: string;
    productNameSnapshot: string;
    productImageSnapshot: string;
    unitSnapshot: string;
    unitPricePaise: number;
    quantity: number;
    lineTotalPaise: number;
  }[];
  statusHistory: {
    id: string;
    newStatus: string;
    reason: string | null;
    createdAt: string;
  }[];
}

const STEP_LABELS: Record<string, string> = {
  PENDING: "Order Placed",
  ACCEPTED: "Merchant Accepted",
  PREPARING: "Preparing Order",
  READY_FOR_PICKUP: "Ready for Pickup",
  DELIVERY_ASSIGNED: "Delivery Partner Assigned",
  PICKED_UP: "Picked Up from Shop",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
};

export function OrderTrackingClient({
  initialOrder,
  justPlaced = false,
}: {
  initialOrder: OrderDetailView;
  justPlaced?: boolean;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [order, setOrder] = useState<OrderDetailView>(initialOrder);
  const [refreshing, setRefreshing] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewSaved, setReviewSaved] = useState(false);

  const refreshOrder = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch(`/api/orders/${order.id}`, { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        if (json?.data?.order) setOrder(json.data.order);
      }
    } finally {
      setRefreshing(false);
    }
  }, [order.id]);

  // Lightweight live demo polling while order is active
  useEffect(() => {
    if (["DELIVERED", "REJECTED", "CANCELLED"].includes(order.orderStatus)) {
      return;
    }
    const timer = setInterval(refreshOrder, 6000);
    return () => clearInterval(timer);
  }, [order.orderStatus, refreshOrder]);

  async function handleCancelOrder() {
    setCancelling(true);
    try {
      const res = await fetch(`/api/orders/${order.id}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: "Cancelled by customer" }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast({
          title: "Cannot cancel order",
          description: json?.error?.message || "Order is already being prepared.",
          type: "error",
        });
        return;
      }
      showToast({ title: "Order cancelled", description: "Stock has been restored.", type: "info" });
      await refreshOrder();
      router.refresh();
    } finally {
      setCancelling(false);
    }
  }

  async function handleReview(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/orders/${order.id}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating, comment }),
    });
    if (res.ok) {
      setReviewSaved(true);
      showToast({ title: "Thank you for your feedback!", type: "success" });
    }
  }

  const currentIndex = ORDER_TIMELINE_STEPS.findIndex(
    (s) => s.status === order.orderStatus
  );
  const isTerminated = order.orderStatus === "REJECTED" || order.orderStatus === "CANCELLED";
  const canCancel = order.orderStatus === "PENDING" || order.orderStatus === "ACCEPTED";

  return (
    <div className="space-y-6">
      {justPlaced && (
        <div className="rounded-xl border border-[#ABEFC6] bg-[#ECFDF3] p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 text-[#12B76A]" aria-hidden="true" />
            <div>
              <h2 className="text-base font-bold text-[#067647]">
                Order {order.orderNumber} Confirmed!
              </h2>
              <p className="mt-1 text-sm text-[#067647]">
                Your order has been sent to {order.shop.name}. The merchant dashboard now shows this order live.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Header Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#EAECF0] bg-white p-5">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold text-[#101828] sm:text-2xl">
              Order {order.orderNumber}
            </h1>
            <StatusBadge status={order.orderStatus} />
            <StatusBadge status={order.paymentStatus} />
          </div>
          <p className="mt-1 text-xs text-[#667085]">
            Placed {formatDateTimeIST(order.createdAt)} • {order.shop.name} •{" "}
            {order.deliveryType === "SCHEDULED"
              ? `Scheduled for ${order.scheduledDate} (${order.scheduledSlot})`
              : "Immediate Delivery"}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button variant="outline" size="sm" loading={refreshing} onClick={refreshOrder}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Refresh Status
          </Button>
          {canCancel && (
            <Button
              variant="outline"
              size="sm"
              loading={cancelling}
              onClick={handleCancelOrder}
              className="border-[#FECDCA] text-[#B42318] hover:bg-[#FEF3F2]"
            >
              Cancel Order
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Timeline & Delivery Info */}
        <div className="space-y-6 lg:col-span-7">
          {isTerminated ? (
            <div className="rounded-xl border border-[#FECDCA] bg-[#FEF3F2] p-5">
              <div className="flex items-start gap-3">
                <XCircle className="mt-0.5 h-5 w-5 text-[#F04438]" aria-hidden="true" />
                <div>
                  <h2 className="text-base font-bold text-[#B42318]">
                    Order {order.orderStatus === "REJECTED" ? "Rejected by Shop" : "Cancelled"}
                  </h2>
                  {order.rejectionReason && (
                    <p className="mt-1 text-sm text-[#B42318]">
                      Reason: {order.rejectionReason}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-[#B42318]">
                    Reserved inventory has been released. Any simulated online payment is marked refunded.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <section className="rounded-xl border border-[#EAECF0] bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#101828]">Live Order Timeline</h2>
                <span className="text-[11px] font-medium text-[#667085]">
                  Auto-updates every 6s
                </span>
              </div>

              <ol className="mt-5 space-y-4">
                {ORDER_TIMELINE_STEPS.map((step, idx) => {
                  const completed = currentIndex >= idx;
                  const current = currentIndex === idx;
                  const historyEntry = order.statusHistory.find(
                    (h) => h.newStatus === step.status
                  );

                  return (
                    <li key={step.status} className="flex items-start gap-3.5">
                      <div
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                          completed
                            ? "border-[#12B76A] bg-[#12B76A] text-white"
                            : "border-[#D0D5DD] bg-white text-[#98A2B3]"
                        }`}
                      >
                        {completed ? "✓" : idx + 1}
                      </div>
                      <div className="flex-1 border-b border-[#F2F4F7] pb-3 last:border-0">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-sm font-semibold ${
                              current
                                ? "text-[#0284C7]"
                                : completed
                                  ? "text-[#101828]"
                                  : "text-[#98A2B3]"
                            }`}
                          >
                            {STEP_LABELS[step.status]}
                          </span>
                          {historyEntry && (
                            <span className="text-[11px] text-[#667085]">
                              {formatDateTimeIST(historyEntry.createdAt)}
                            </span>
                          )}
                        </div>
                        {current && order.orderStatus !== "DELIVERED" && (
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-[#0284C7]">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            Current active stage
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          )}

          {/* Customer Delivery Code Card */}
          {order.deliveryCode && !isTerminated && order.orderStatus !== "DELIVERED" && (
            <section className="rounded-xl border border-[#7DD3FC] bg-[#F0F9FF] p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <KeyRound className="mt-0.5 h-5 w-5 text-[#0284C7]" aria-hidden="true" />
                  <div>
                    <h2 className="text-sm font-bold text-[#0369A1]">
                      Your Delivery Confirmation Code
                    </h2>
                    <p className="mt-0.5 text-xs text-[#026AA2]">
                      Share this 4-digit code with your delivery partner at doorstep handoff.
                    </p>
                  </div>
                </div>
                <div className="rounded-lg border border-[#38BDF8] bg-white px-4 py-2 font-mono text-2xl font-bold tracking-widest text-[#101828]">
                  {order.deliveryCode}
                </div>
              </div>
            </section>
          )}

          {/* Delivery Partner & Mock Local Map */}
          {order.deliveryPartner && (
            <section className="rounded-xl border border-[#EAECF0] bg-white p-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-[#101828]">
                <Truck className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                Assigned Delivery Partner
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg bg-[#F8FAFC] p-3 text-xs">
                  <p className="font-semibold text-[#101828]">
                    {order.deliveryPartner.user.name}
                  </p>
                  <p className="mt-0.5 text-[#475467]">
                    {order.deliveryPartner.vehicleType} • {order.deliveryPartner.vehicleNumber || "Demo Vehicle"}
                  </p>
                  <p className="mt-0.5 text-[#667085]">
                    Phone: {order.deliveryPartner.user.phone}
                  </p>
                </div>
                <div className="rounded-lg border border-dashed border-[#D0D5DD] bg-[#F8FAFC] p-3 text-xs text-[#667085]">
                  <p className="font-semibold text-[#344054]">Route Preview (Demo Notice)</p>
                  <p className="mt-0.5">
                    {order.shop.name} → {order.addressSnapshot?.city || "Surendranagar"} ({order.addressSnapshot?.pincode})
                  </p>
                  <p className="mt-1 text-[11px]">
                    Simulated demo dispatch — live GPS map is disabled when no map API key is configured.
                  </p>
                </div>
              </div>
            </section>
          )}

          {order.orderStatus === "DELIVERED" && !reviewSaved && (
            <section className="rounded-xl border border-[#EAECF0] bg-white p-5">
              <h2 className="text-base font-bold text-[#101828]">Rate Your Experience</h2>
              <form onSubmit={handleReview} className="mt-3 space-y-3">
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      aria-label={`Rate ${n} stars`}
                      className={`rounded-lg border p-2 cursor-pointer ${
                        rating >= n
                          ? "border-[#F79009] bg-[#FFFAEB] text-[#F79009]"
                          : "border-[#EAECF0] text-[#98A2B3]"
                      }`}
                    >
                      <Star className="h-4 w-4 fill-current" aria-hidden="true" />
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Optional feedback for Neighbourhood Demo Store"
                  className="h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
                />
                <Button type="submit" size="sm">
                  Submit Review
                </Button>
              </form>
            </section>
          )}
        </div>

        {/* Right: Items & Address Snapshot */}
        <div className="space-y-6 lg:col-span-5">
          <section className="rounded-xl border border-[#EAECF0] bg-white p-5">
            <h2 className="text-base font-bold text-[#101828]">Items Ordered</h2>
            <ul className="mt-4 divide-y divide-[#EAECF0]">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div className="flex items-center gap-3">
                    <img
                      src={item.productImageSnapshot}
                      alt={item.productNameSnapshot}
                      className="h-11 w-11 rounded-lg border border-[#EAECF0] bg-[#F8FAFC] object-contain p-1"
                    />
                    <div>
                      <p className="font-medium text-[#101828]">{item.productNameSnapshot}</p>
                      <p className="text-xs text-[#667085]">
                        {item.quantity} × {formatINR(item.unitPricePaise)} ({item.unitSnapshot})
                      </p>
                    </div>
                  </div>
                  <span className="font-semibold text-[#101828]">
                    {formatINR(item.lineTotalPaise)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-2 border-t border-[#EAECF0] pt-4 text-sm">
              <div className="flex justify-between text-[#475467]">
                <span>Subtotal</span>
                <span>{formatINR(order.subtotalPaise)}</span>
              </div>
              <div className="flex justify-between text-[#475467]">
                <span>Delivery Fee</span>
                <span>{formatINR(order.deliveryFeePaise)}</span>
              </div>
              <div className="flex justify-between border-t border-[#EAECF0] pt-2 text-base font-bold text-[#101828]">
                <span>Total ({order.paymentMethod.replace(/_/g, " ")})</span>
                <span>{formatINR(order.totalPaise)}</span>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-[#EAECF0] bg-white p-5 text-sm">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#101828]">
              <MapPin className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
              Delivery Address
            </h2>
            <div className="mt-3 space-y-1 text-xs text-[#475467]">
              <p className="font-semibold text-[#101828]">
                {order.addressSnapshot?.recipientName} ({order.addressSnapshot?.phone})
              </p>
              <p>{order.addressSnapshot?.addressLine1}</p>
              {order.addressSnapshot?.landmark && (
                <p>Landmark: {order.addressSnapshot.landmark}</p>
              )}
              <p>
                {order.addressSnapshot?.city}, {order.addressSnapshot?.pincode}
              </p>
            </div>
            <Link
              href="/customer/orders"
              className="mt-4 inline-block text-xs font-semibold text-[#0284C7] hover:underline"
            >
              ← Back to All Orders
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
