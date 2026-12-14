"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Truck, MapPin, PackageCheck, XCircle } from "lucide-react";
import { formatDateTimeIST, formatINR } from "@/lib/utils/format";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { useToast } from "@/components/ui/ToastProvider";

interface MerchantOrderDetail {
  id: string;
  orderNumber: string;
  orderStatus: string;
  paymentMethod: string;
  paymentStatus: string;
  deliveryType: string;
  scheduledDate: string | null;
  scheduledSlot: string | null;
  subtotalPaise: number;
  deliveryFeePaise: number;
  totalPaise: number;
  customerNote: string | null;
  rejectionReason: string | null;
  createdAt: string;
  customer: { name: string; phone: string };
  addressSnapshot: {
    recipientName?: string;
    phone?: string;
    addressLine1?: string;
    landmark?: string;
    city?: string;
    pincode?: string;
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
    changedBy: { name: string; role: string };
  }[];
}

export function MerchantOrderDetailClient({
  initialOrder,
}: {
  initialOrder: MerchantOrderDetail;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [order, setOrder] = useState(initialOrder);
  const [busy, setBusy] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  async function updateStatus(
    status: "ACCEPTED" | "REJECTED" | "PREPARING" | "READY_FOR_PICKUP",
    reason?: string
  ) {
    setBusy(true);
    try {
      const res = await fetch(`/api/merchant/orders/${order.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, reason }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast({
          title: "Action failed",
          description: json?.error?.message || "Cannot update order status.",
          type: "error",
        });
        return;
      }

      const detailRes = await fetch(`/api/merchant/orders/${order.id}`, { cache: "no-store" });
      if (detailRes.ok) {
        const detailJson = await detailRes.json();
        setOrder(detailJson.data.order);
      }

      setRejectOpen(false);
      setRejectReason("");
      showToast({
        title: `Order marked ${status.replace(/_/g, " ")}`,
        description:
          status === "READY_FOR_PICKUP"
            ? "Available now on the Delivery Partner dashboard."
            : undefined,
        type: "success",
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <Link
        href="/merchant/orders"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475467] hover:text-[#101828]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Orders
      </Link>

      {/* Top Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#EAECF0] bg-white p-5">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold text-[#101828] sm:text-2xl">
              {order.orderNumber}
            </h1>
            <StatusBadge status={order.orderStatus} />
            <StatusBadge status={order.paymentStatus} />
          </div>
          <p className="mt-1 text-xs text-[#667085]">
            Placed {formatDateTimeIST(order.createdAt)} •{" "}
            {order.deliveryType === "SCHEDULED"
              ? `Scheduled: ${order.scheduledDate} (${order.scheduledSlot})`
              : "Immediate Delivery"}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {order.orderStatus === "PENDING" && (
            <>
              <Button
                variant="outline"
                loading={busy}
                onClick={() => setRejectOpen(true)}
                className="border-[#FECDCA] text-[#B42318] hover:bg-[#FEF3F2]"
              >
                <XCircle className="h-4 w-4" aria-hidden="true" />
                Reject Order
              </Button>
              <Button
                variant="primary"
                loading={busy}
                onClick={() => updateStatus("ACCEPTED")}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Accept Order
              </Button>
            </>
          )}

          {order.orderStatus === "ACCEPTED" && (
            <Button
              variant="accent"
              loading={busy}
              onClick={() => updateStatus("PREPARING")}
            >
              Mark as Preparing
            </Button>
          )}

          {order.orderStatus === "PREPARING" && (
            <Button
              variant="primary"
              loading={busy}
              onClick={() => updateStatus("READY_FOR_PICKUP")}
            >
              <PackageCheck className="h-4 w-4" aria-hidden="true" />
              Mark Ready for Pickup
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-xl border border-[#EAECF0] bg-white p-5">
            <h2 className="text-base font-bold text-[#101828]">Order Items</h2>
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
                      <p className="font-semibold text-[#101828]">{item.productNameSnapshot}</p>
                      <p className="text-xs text-[#667085]">
                        {item.quantity} × {formatINR(item.unitPricePaise)} ({item.unitSnapshot})
                      </p>
                    </div>
                  </div>
                  <span className="font-bold text-[#101828]">
                    {formatINR(item.lineTotalPaise)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-1.5 border-t border-[#EAECF0] pt-4 text-sm">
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

          <section className="rounded-xl border border-[#EAECF0] bg-white p-5">
            <h2 className="text-base font-bold text-[#101828]">Status Audit Trail</h2>
            <ol className="mt-4 space-y-3 text-xs">
              {order.statusHistory.map((h) => (
                <li
                  key={h.id}
                  className="flex items-start justify-between gap-3 rounded-lg bg-[#F8FAFC] p-3"
                >
                  <div>
                    <p className="font-semibold text-[#101828]">
                      {h.newStatus.replace(/_/g, " ")}
                    </p>
                    <p className="text-[#667085]">
                      By {h.changedBy.name} ({h.changedBy.role})
                      {h.reason ? ` — ${h.reason}` : ""}
                    </p>
                  </div>
                  <span className="text-[#667085] whitespace-nowrap">
                    {formatDateTimeIST(h.createdAt)}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <section className="rounded-xl border border-[#EAECF0] bg-white p-5 text-sm">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#101828]">
              <MapPin className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
              Customer &amp; Drop Address
            </h2>
            <div className="mt-3 space-y-1 text-xs text-[#475467]">
              <p className="font-semibold text-[#101828]">
                {order.customer.name} ({order.customer.phone})
              </p>
              <p>{order.addressSnapshot?.addressLine1}</p>
              {order.addressSnapshot?.landmark && (
                <p>Landmark: {order.addressSnapshot.landmark}</p>
              )}
              <p>
                {order.addressSnapshot?.city}, {order.addressSnapshot?.pincode}
              </p>
              {order.customerNote && (
                <p className="mt-2 rounded bg-[#FFFAEB] p-2 text-[#B54708]">
                  Customer Note: {order.customerNote}
                </p>
              )}
            </div>
          </section>

          <section className="rounded-xl border border-[#EAECF0] bg-white p-5 text-sm">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#101828]">
              <Truck className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
              Delivery Assignment
            </h2>
            {order.deliveryPartner ? (
              <div className="mt-3 space-y-1 text-xs text-[#475467]">
                <p className="font-semibold text-[#101828]">
                  {order.deliveryPartner.user.name}
                </p>
                <p>
                  {order.deliveryPartner.vehicleType} •{" "}
                  {order.deliveryPartner.vehicleNumber || "Demo Vehicle"}
                </p>
                <p>Contact: {order.deliveryPartner.user.phone}</p>
              </div>
            ) : (
              <p className="mt-2 text-xs text-[#667085]">
                {order.orderStatus === "READY_FOR_PICKUP"
                  ? "Waiting for an online delivery partner to accept this pickup."
                  : "Delivery partner assignment opens once the order is marked Ready for Pickup."}
              </p>
            )}
          </section>
        </div>
      </div>

      <ModalDialog
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        title="Reject Order"
        description="Provide a clear reason for the customer. Reserved inventory will be restored automatically."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateStatus("REJECTED", rejectReason);
          }}
          className="space-y-4"
        >
          <div>
            <label htmlFor="reject-reason" className="block text-xs font-medium text-[#344054]">
              Rejection Reason *
            </label>
            <textarea
              id="reject-reason"
              required
              minLength={3}
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g., Store closing early today / item damaged in shelf check"
              className="mt-1 w-full rounded-lg border border-[#D0D5DD] p-3 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2.5">
            <Button variant="outline" onClick={() => setRejectOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" loading={busy}>
              Confirm Reject
            </Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
