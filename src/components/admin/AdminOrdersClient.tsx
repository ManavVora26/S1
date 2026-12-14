"use client";

import React, { useMemo, useState } from "react";
import { Search, Eye } from "lucide-react";
import { formatDateTimeIST, formatINR } from "@/lib/utils/format";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ModalDialog } from "@/components/ui/ModalDialog";

interface AdminOrderRow {
  id: string;
  orderNumber: string;
  orderStatus: string;
  paymentMethod: string;
  paymentStatus: string;
  deliveryType: string;
  scheduledDate: string | null;
  scheduledSlot: string | null;
  totalPaise: number;
  subtotalPaise: number;
  deliveryFeePaise: number;
  createdAt: string;
  customer: { name: string; phone: string; email: string };
  shop: { name: string; slug: string };
  deliveryPartner: {
    vehicleType: string;
    vehicleNumber: string | null;
    user: { name: string; phone: string };
  } | null;
  items: {
    id: string;
    productNameSnapshot: string;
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

export function AdminOrdersClient({
  initialOrders,
}: {
  initialOrders: AdminOrderRow[];
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selected, setSelected] = useState<AdminOrderRow | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialOrders.filter((o) => {
      const matchStatus = !statusFilter || o.orderStatus === statusFilter;
      const matchQ =
        !q ||
        o.orderNumber.toLowerCase().includes(q) ||
        o.customer.name.toLowerCase().includes(q) ||
        o.shop.name.toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }, [initialOrders, search, statusFilter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-xl border border-[#EAECF0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <label htmlFor="admin-order-search" className="sr-only">
            Search all orders
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]"
            aria-hidden="true"
          />
          <input
            id="admin-order-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Order #, customer, or shop..."
            className="h-9 w-full rounded-lg border border-[#D0D5DD] bg-[#F8FAFC] pl-9 pr-3 text-sm"
          />
        </div>

        <select
          aria-label="Filter orders by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-lg border border-[#D0D5DD] bg-white px-3 text-sm"
        >
          <option value="">All Statuses ({initialOrders.length})</option>
          {[
            "PENDING",
            "ACCEPTED",
            "PREPARING",
            "READY_FOR_PICKUP",
            "DELIVERY_ASSIGNED",
            "PICKED_UP",
            "OUT_FOR_DELIVERY",
            "DELIVERED",
            "REJECTED",
            "CANCELLED",
          ].map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, " ")}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-xl border border-[#EAECF0] bg-white">
        <div tabIndex={0} role="region" aria-label="Platform orders" className="gv-table-region">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-[#EAECF0] bg-[#F8FAFC] text-xs font-semibold text-[#667085]">
              <tr>
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Shop</th>
                <th className="px-4 py-3">Delivery Partner</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAECF0]">
              {filtered.map((o) => (
                <tr key={o.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3 font-semibold text-[#101828] whitespace-nowrap">
                    {o.orderNumber}
                    <span className="block text-[11px] font-normal text-[#667085]">
                      {formatDateTimeIST(o.createdAt)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#344054]">{o.customer.name}</td>
                  <td className="px-4 py-3 text-[#344054]">{o.shop.name}</td>
                  <td className="px-4 py-3 text-xs text-[#475467]">
                    {o.deliveryPartner ? o.deliveryPartner.user.name : "Unassigned"}
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#101828]">
                    {formatINR(o.totalPaise)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={o.paymentStatus} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={o.orderStatus} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setSelected(o)}
                      className="inline-flex h-8 items-center gap-1 rounded-md border border-[#D0D5DD] px-2.5 text-xs font-medium text-[#101828] hover:bg-[#F8FAFC]"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ModalDialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Order Audit View: ${selected?.orderNumber ?? ""}`}
        description="Read-only record. Completed orders cannot be silently altered."
        maxWidthClass="max-w-2xl"
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="grid gap-3 rounded-lg bg-[#F8FAFC] p-3 text-xs sm:grid-cols-3">
              <div>
                <span className="text-[#667085]">Customer</span>
                <p className="font-semibold text-[#101828]">{selected.customer.name}</p>
                <p className="text-[#475467]">{selected.customer.phone}</p>
              </div>
              <div>
                <span className="text-[#667085]">Shop</span>
                <p className="font-semibold text-[#101828]">{selected.shop.name}</p>
                <p className="text-[#475467]">{selected.deliveryType}</p>
              </div>
              <div>
                <span className="text-[#667085]">Delivery Partner</span>
                <p className="font-semibold text-[#101828]">
                  {selected.deliveryPartner?.user.name || "Unassigned"}
                </p>
                <p className="text-[#475467]">
                  {selected.deliveryPartner?.vehicleNumber || "—"}
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#667085]">
                Line Items
              </h3>
              <ul className="mt-2 divide-y divide-[#EAECF0] text-xs">
                {selected.items.map((item) => (
                  <li key={item.id} className="flex justify-between py-2">
                    <span>
                      {item.quantity} × {item.productNameSnapshot}
                    </span>
                    <span className="font-semibold">{formatINR(item.lineTotalPaise)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex justify-between border-t border-[#EAECF0] pt-2 text-sm font-bold">
                <span>Total ({selected.paymentMethod.replace(/_/g, " ")})</span>
                <span>{formatINR(selected.totalPaise)}</span>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#667085]">
                Status History
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs">
                {selected.statusHistory.map((h) => (
                  <li key={h.id} className="flex justify-between text-[#475467]">
                    <span>
                      <strong>{h.newStatus.replace(/_/g, " ")}</strong>
                      {h.reason ? ` — ${h.reason}` : ""}
                    </span>
                    <span>{formatDateTimeIST(h.createdAt)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
