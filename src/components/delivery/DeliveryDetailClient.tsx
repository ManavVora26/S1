"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Package,
  Truck,
  KeyRound,
  Phone,
} from "lucide-react";
import { formatDateTimeIST, formatINR } from "@/lib/utils/format";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/StateBlocks";
import { useToast } from "@/components/ui/ToastProvider";

interface DeliveryDetailData {
  id: string;
  orderNumber: string;
  orderStatus: string;
  paymentMethod: string;
  paymentStatus: string;
  deliveryType: string;
  scheduledDate: string | null;
  scheduledSlot: string | null;
  totalPaise: number;
  deliveryFeePaise: number;
  createdAt: string;
  customer: { name: string; phone: string };
  shop: { name: string; address: string; city: string; phone: string };
  addressSnapshot: {
    recipientName?: string;
    phone?: string;
    addressLine1?: string;
    landmark?: string;
    city?: string;
    pincode?: string;
  };
  items: {
    id: string;
    productNameSnapshot: string;
    unitSnapshot: string;
    quantity: number;
  }[];
}

export function DeliveryDetailClient({
  initialOrder,
}: {
  initialOrder: DeliveryDetailData;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [order, setOrder] = useState(initialOrder);
  const [deliveryCode, setDeliveryCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function runAction(endpoint: string, body?: object) {
    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json?.error?.message || "Could not complete action.");
        showToast({
          title: "Verification failed",
          description: json?.error?.message,
          type: "error",
        });
        return;
      }

      setOrder((prev) => ({
        ...prev,
        orderStatus: json.data.order.orderStatus,
        paymentStatus: json.data.order.paymentStatus ?? prev.paymentStatus,
      }));
      showToast({
        title: `Status updated: ${json.data.order.orderStatus.replace(/_/g, " ")}`,
        type: "success",
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/delivery"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475467] hover:text-[#101828]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Delivery Dashboard
      </Link>

      {errorMsg && <ErrorBanner message={errorMsg} />}

      <section className="rounded-xl border border-[#EAECF0] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-bold text-[#101828]">{order.orderNumber}</h1>
              <StatusBadge status={order.orderStatus} />
            </div>
            <p className="mt-1 text-xs text-[#667085]">
              Placed {formatDateTimeIST(order.createdAt)} • Collect{" "}
              {order.paymentMethod === "COD"
                ? `${formatINR(order.totalPaise)} Cash on Delivery`
                : "Prepaid (Demo Online/UPI)"}
            </p>
          </div>
          <span className="rounded-full bg-[#ECFDF3] px-3 py-1 text-xs font-bold text-[#067647]">
            Payout: {formatINR(order.deliveryFeePaise > 0 ? order.deliveryFeePaise : 2500)}
          </span>
        </div>

        {/* Action Workflow */}
        <div className="mt-6 border-t border-[#EAECF0] pt-5">
          {order.orderStatus === "DELIVERY_ASSIGNED" && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-[#344054]">
                Step 1: Visit <strong>{order.shop.name}</strong> and collect the packed items.
              </p>
              <Button
                variant="primary"
                loading={busy}
                onClick={() => runAction(`/api/delivery/orders/${order.id}/pickup`)}
              >
                <Package className="h-4 w-4" aria-hidden="true" />
                Confirm Shop Pickup
              </Button>
            </div>
          )}

          {order.orderStatus === "PICKED_UP" && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-[#344054]">
                Step 2: Start navigation to the customer&apos;s address.
              </p>
              <Button
                variant="accent"
                loading={busy}
                onClick={() => runAction(`/api/delivery/orders/${order.id}/start`)}
              >
                <Truck className="h-4 w-4" aria-hidden="true" />
                Start Out for Delivery
              </Button>
            </div>
          )}

          {order.orderStatus === "OUT_FOR_DELIVERY" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runAction(`/api/delivery/orders/${order.id}/complete`, { deliveryCode });
              }}
              className="space-y-4 rounded-xl border border-[#7DD3FC] bg-[#F0F9FF] p-4"
            >
              <div className="flex items-start gap-2.5">
                <KeyRound className="mt-0.5 h-5 w-5 text-[#0284C7]" aria-hidden="true" />
                <div>
                  <h2 className="text-sm font-bold text-[#0369A1]">
                    Step 3: Enter Customer 4-Digit Confirmation Code
                  </h2>
                  <p className="mt-0.5 text-xs text-[#026AA2]">
                    Ask {order.customer.name} for the 4-digit code shown on their Order Tracking screen.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label htmlFor="delivery-otp-code" className="sr-only">
                  4-digit delivery confirmation code
                </label>
                <input
                  id="delivery-otp-code"
                  type="text"
                  inputMode="numeric"
                  pattern="\d{4}"
                  maxLength={4}
                  required
                  value={deliveryCode}
                  onChange={(e) => setDeliveryCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="4-digit code"
                  className="h-11 w-40 rounded-lg border border-[#38BDF8] bg-white px-4 font-mono text-lg font-bold tracking-widest text-[#101828]"
                />
                <Button type="submit" variant="primary" size="lg" loading={busy}>
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Complete Delivery
                </Button>
              </div>
            </form>
          )}

          {order.orderStatus === "DELIVERED" && (
            <div className="flex items-center gap-3 rounded-xl border border-[#ABEFC6] bg-[#ECFDF3] p-4 text-sm font-semibold text-[#067647]">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              Delivery completed and verified with customer code!
            </div>
          )}
        </div>
      </section>

      {/* Pickup & Drop Cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-xl border border-[#EAECF0] bg-white p-5">
          <h2 className="flex items-center gap-2 text-sm font-bold text-[#101828]">
            <MapPin className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
            Pickup Location
          </h2>
          <p className="mt-2 text-sm font-semibold text-[#101828]">{order.shop.name}</p>
          <p className="mt-1 text-xs text-[#475467]">
            {order.shop.address}, {order.shop.city}
          </p>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-[#667085]">
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            {order.shop.phone}
          </p>
        </section>

        <section className="rounded-xl border border-[#EAECF0] bg-white p-5">
          <h2 className="flex items-center gap-2 text-sm font-bold text-[#101828]">
            <MapPin className="h-4 w-4 text-[#12B76A]" aria-hidden="true" />
            Customer Drop-off
          </h2>
          <p className="mt-2 text-sm font-semibold text-[#101828]">
            {order.addressSnapshot?.recipientName || order.customer.name}
          </p>
          <p className="mt-1 text-xs text-[#475467]">
            {order.addressSnapshot?.addressLine1}
          </p>
          {order.addressSnapshot?.landmark && (
            <p className="text-xs text-[#667085]">
              Landmark: {order.addressSnapshot.landmark}
            </p>
          )}
          <p className="text-xs text-[#667085]">
            {order.addressSnapshot?.city}, {order.addressSnapshot?.pincode}
          </p>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-[#667085]">
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            {order.addressSnapshot?.phone || order.customer.phone}
          </p>
        </section>
      </div>

      {/* Items Checklist */}
      <section className="rounded-xl border border-[#EAECF0] bg-white p-5">
        <h2 className="text-sm font-bold text-[#101828]">
          Package Checklist ({order.items.length} item types)
        </h2>
        <ul className="mt-3 divide-y divide-[#EAECF0] text-sm">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between py-2">
              <span className="text-[#344054]">{item.productNameSnapshot}</span>
              <span className="font-semibold text-[#101828]">
                {item.quantity} × {item.unitSnapshot}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
