"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Truck,
  CheckCircle2,
  IndianRupee,
  RefreshCw,
  MapPin,
  ArrowRight,
  Power,
} from "lucide-react";
import { formatINR } from "@/lib/utils/format";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/StateBlocks";
import { useToast } from "@/components/ui/ToastProvider";

interface DeliveryOrderCard {
  id: string;
  orderNumber: string;
  orderStatus: string;
  deliveryType: string;
  scheduledDate: string | null;
  scheduledSlot: string | null;
  deliveryFeePaise: number;
  totalPaise: number;
  paymentMethod: string;
  addressSnapshot: {
    city?: string;
    pincode?: string;
    addressLine1?: string;
    landmark?: string;
  };
  shop: {
    name: string;
    address: string;
    city: string;
  };
  items: { id: string }[];
}

export function DeliveryDashboardClient({
  initialIsOnline,
  initialAvailable,
  initialActive,
  completedCount,
  demoEarningsPaise,
}: {
  initialIsOnline: boolean;
  initialAvailable: DeliveryOrderCard[];
  initialActive: DeliveryOrderCard | null;
  completedCount: number;
  demoEarningsPaise: number;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isOnline, setIsOnline] = useState(initialIsOnline);
  const [available, setAvailable] = useState(initialAvailable);
  const [active, setActive] = useState(initialActive);
  const [toggling, setToggling] = useState(false);
  const [acceptingId, setAcceptingId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const refreshData = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/delivery/dashboard", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setIsOnline(json.data.partner.isOnline);
        setAvailable(json.data.availableOrders);
        setActive(json.data.activeDelivery);
      }
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(refreshData, 7000);
    return () => clearInterval(timer);
  }, [refreshData]);

  async function toggleOnline() {
    setToggling(true);
    try {
      const res = await fetch("/api/delivery/availability", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isOnline: !isOnline }),
      });
      if (res.ok) {
        const next = !isOnline;
        setIsOnline(next);
        showToast({
          title: next ? "You are now Online" : "You are now Offline",
          type: "info",
        });
        router.refresh();
      }
    } finally {
      setToggling(false);
    }
  }

  async function acceptOrder(orderId: string) {
    setAcceptingId(orderId);
    try {
      const res = await fetch(`/api/delivery/orders/${orderId}/accept`, {
        method: "POST",
      });
      const json = await res.json();
      if (!res.ok) {
        showToast({
          title: "Cannot accept delivery",
          description: json?.error?.message || "Order is no longer available.",
          type: "error",
        });
        await refreshData();
        return;
      }

      showToast({
        title: "Delivery accepted!",
        description: "Proceed to the shop for pickup.",
        type: "success",
      });
      router.push(`/delivery/orders/${orderId}`);
      router.refresh();
    } finally {
      setAcceptingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Availability Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#EAECF0] bg-white p-5">
        <div>
          <h1 className="text-xl font-bold text-[#101828] sm:text-2xl">
            Delivery Partner Workspace
          </h1>
          <p className="mt-1 text-xs text-[#667085]">
            {isOnline
              ? "Online and receiving eligible local pickups in Surendranagar."
              : "Offline — switch Online to accept ready delivery requests."}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button variant="outline" size="sm" loading={refreshing} onClick={refreshData}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Refresh
          </Button>
          <Button
            variant={isOnline ? "outline" : "primary"}
            size="sm"
            loading={toggling}
            onClick={toggleOnline}
          >
            <Power className="h-3.5 w-3.5" aria-hidden="true" />
            {isOnline ? "Go Offline" : "Go Online"}
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#EAECF0] bg-white p-5">
          <div className="flex items-center justify-between text-xs text-[#667085]">
            <span>Available Requests</span>
            <Truck className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#101828]">{available.length}</p>
        </div>
        <div className="rounded-xl border border-[#EAECF0] bg-white p-5">
          <div className="flex items-center justify-between text-xs text-[#667085]">
            <span>Completed Deliveries</span>
            <CheckCircle2 className="h-4 w-4 text-[#12B76A]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#101828]">{completedCount}</p>
        </div>
        <div className="rounded-xl border border-[#EAECF0] bg-white p-5">
          <div className="flex items-center justify-between text-xs text-[#667085]">
            <span>Demo Earnings</span>
            <IndianRupee className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#101828]">
            {formatINR(demoEarningsPaise)}
          </p>
        </div>
      </div>

      {/* Active Delivery Card */}
      {active && (
        <section className="rounded-xl border-2 border-[#38BDF8] bg-[#F0F9FF] p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0369A1]">
                  ACTIVE ASSIGNMENT
                </span>
                <StatusBadge status={active.orderStatus} />
              </div>
              <h2 className="mt-1 text-lg font-bold text-[#101828]">
                {active.orderNumber} • {active.shop.name}
              </h2>
              <p className="mt-1 text-xs text-[#344054]">
                Drop: {active.addressSnapshot?.addressLine1}, {active.addressSnapshot?.city}
              </p>
            </div>

            <Link
              href={`/delivery/orders/${active.id}`}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#101828] px-4 text-sm font-semibold text-white hover:bg-[#1D2939]"
            >
              Continue Delivery
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}

      {/* Available Delivery Requests */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#101828]">
            Available Delivery Requests
          </h2>
          <Link
            href="/delivery/orders"
            className="text-xs font-semibold text-[#0284C7] hover:underline"
          >
            View requests page →
          </Link>
        </div>

        {available.length === 0 ? (
          <EmptyState
            icon={<Truck className="h-6 w-6" aria-hidden="true" />}
            title="No ready pickups right now"
            description="Orders appear here as soon as a merchant accepts, packs, and marks an order Ready for Pickup."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {available.map((order) => (
              <div
                key={order.id}
                className="flex flex-col justify-between rounded-xl border border-[#EAECF0] bg-white p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#101828]">
                      {order.orderNumber}
                    </span>
                    <span className="rounded-full bg-[#ECFDF3] px-2.5 py-0.5 text-xs font-semibold text-[#067647]">
                      Delivery Fee: {formatINR(order.deliveryFeePaise > 0 ? order.deliveryFeePaise : 2500)}
                    </span>
                  </div>

                  <div className="mt-3 space-y-2 text-xs text-[#475467]">
                    <p className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0284C7]" aria-hidden="true" />
                      <span>
                        <strong>Pickup:</strong> {order.shop.name} — {order.shop.address}, {order.shop.city}
                      </span>
                    </p>
                    <p className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#12B76A]" aria-hidden="true" />
                      <span>
                        <strong>Drop:</strong> {order.addressSnapshot?.addressLine1}, {order.addressSnapshot?.city} ({order.addressSnapshot?.pincode})
                      </span>
                    </p>
                    <p className="text-[#667085]">
                      {order.items.length} item(s) • Order Value {formatINR(order.totalPaise)} •{" "}
                      {order.deliveryType === "SCHEDULED"
                        ? `Scheduled: ${order.scheduledDate} (${order.scheduledSlot})`
                        : "Immediate (~1.8 km est.)"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#EAECF0] pt-4">
                  <span className="text-xs font-medium text-[#667085]">
                    {order.paymentMethod.replace(/_/g, " ")}
                  </span>
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={!isOnline || Boolean(active)}
                    loading={acceptingId === order.id}
                    onClick={() => acceptOrder(order.id)}
                  >
                    {active ? "Finish Active First" : "Accept Delivery"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
