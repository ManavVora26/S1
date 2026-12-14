"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { RefreshCw, Search } from "lucide-react";
import { formatDateTimeIST, formatINR } from "@/lib/utils/format";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/StateBlocks";

interface MerchantOrderRow {
  id: string;
  orderNumber: string;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  deliveryType: string;
  scheduledDate: string | null;
  scheduledSlot: string | null;
  totalPaise: number;
  createdAt: string;
  customer: { name: string; phone: string };
  items: { id: string }[];
  deliveryPartner: {
    vehicleType: string;
    user: { name: string; phone: string };
  } | null;
}

const FILTER_TABS = [
  { key: "", label: "All" },
  { key: "PENDING", label: "New / Pending" },
  { key: "ACCEPTED", label: "Accepted" },
  { key: "PREPARING", label: "Preparing" },
  { key: "READY_FOR_PICKUP", label: "Ready for Pickup" },
  { key: "DELIVERED", label: "Delivered" },
  { key: "REJECTED", label: "Rejected" },
];

export function MerchantOrdersClient({
  initialOrders,
}: {
  initialOrders: MerchantOrderRow[];
}) {
  const [orders, setOrders] = useState<MerchantOrderRow[]>(initialOrders);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrders = useCallback(async () => {
    setRefreshing(true);
    try {
      const qs = new URLSearchParams();
      if (statusFilter) qs.set("status", statusFilter);
      if (search.trim()) qs.set("q", search.trim());
      const res = await fetch(`/api/merchant/orders?${qs.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const json = await res.json();
        setOrders(json.data.orders);
      }
    } finally {
      setRefreshing(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    const timer = setInterval(fetchOrders, 7000);
    return () => clearInterval(timer);
  }, [fetchOrders]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-xl border border-[#EAECF0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <label htmlFor="merchant-order-search" className="sr-only">
            Search orders
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]"
            aria-hidden="true"
          />
          <input
            id="merchant-order-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order # or customer..."
            className="h-9 w-full rounded-lg border border-[#D0D5DD] bg-[#F8FAFC] pl-9 pr-3 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium cursor-pointer ${
                statusFilter === tab.key
                  ? "bg-[#101828] text-white"
                  : "bg-[#F8FAFC] text-[#475467] hover:bg-[#EAECF0]"
              }`}
            >
              {tab.label}
            </button>
          ))}
          <Button variant="outline" size="sm" loading={refreshing} onClick={fetchOrders}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Refresh
          </Button>
        </div>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          title="No orders match this filter"
          description="Incoming customer orders appear here automatically as soon as they are placed."
          action={
            statusFilter || search ? (
              <Button
                variant="outline"
                onClick={() => {
                  setStatusFilter("");
                  setSearch("");
                }}
              >
                Show All Orders
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="rounded-xl border border-[#EAECF0] bg-white">
          <div
            tabIndex={0}
            role="region"
            aria-label="Merchant orders list"
            className="gv-table-region"
          >
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-[#EAECF0] bg-[#F8FAFC] text-xs font-semibold text-[#667085]">
                <tr>
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Delivery</th>
                  <th className="px-4 py-3">Partner</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAECF0]">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3 font-semibold text-[#101828] whitespace-nowrap">
                      {o.orderNumber}
                      <span className="block text-[11px] font-normal text-[#667085]">
                        {formatDateTimeIST(o.createdAt)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#101828]">{o.customer.name}</p>
                      <p className="text-xs text-[#667085]">{o.customer.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-[#475467]">{o.items.length}</td>
                    <td className="px-4 py-3 font-semibold text-[#101828]">
                      {formatINR(o.totalPaise)}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#475467]">
                      {o.deliveryType === "SCHEDULED"
                        ? `${o.scheduledDate} (${o.scheduledSlot})`
                        : "Immediate"}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#475467]">
                      {o.deliveryPartner ? o.deliveryPartner.user.name : "Unassigned"}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={o.orderStatus} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/merchant/orders/${o.id}`}
                        className="inline-flex h-8 items-center rounded-md bg-[#101828] px-3 text-xs font-semibold text-white hover:bg-[#1D2939]"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
