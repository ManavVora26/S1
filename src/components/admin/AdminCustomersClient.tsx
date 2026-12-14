"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";

interface CustomerRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  isActive: boolean;
  _count: { ordersAsCustomer: number };
}

export function AdminCustomersClient({
  initialCustomers,
}: {
  initialCustomers: CustomerRow[];
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [customers, setCustomers] = useState(initialCustomers);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function toggleStatus(c: CustomerRow) {
    setBusyId(c.id);
    try {
      const res = await fetch(`/api/admin/users/${c.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !c.isActive }),
      });
      const json = await res.json();
      if (res.ok) {
        setCustomers((prev) =>
          prev.map((row) =>
            row.id === c.id ? { ...row, isActive: json.data.user.isActive } : row
          )
        );
        showToast({
          title: `Customer ${json.data.user.isActive ? "activated" : "deactivated"}`,
          type: "info",
        });
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="rounded-xl border border-[#EAECF0] bg-white">
      <div tabIndex={0} role="region" aria-label="Registered customers" className="gv-table-region">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-[#EAECF0] bg-[#F8FAFC] text-xs font-semibold text-[#667085]">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Orders Placed</th>
              <th className="px-4 py-3">Account Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAECF0]">
            {customers.map((c) => (
              <tr key={c.id} className="hover:bg-[#F8FAFC]">
                <td className="px-4 py-3 font-semibold text-[#101828]">{c.name}</td>
                <td className="px-4 py-3 text-xs text-[#475467]">
                  <div>{c.email}</div>
                  <div>{c.phone}</div>
                </td>
                <td className="px-4 py-3 font-medium text-[#101828]">
                  {c._count.ordersAsCustomer}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge
                    status={c.isActive ? "APPROVED" : "SUSPENDED"}
                    customLabel={c.isActive ? "Active" : "Suspended"}
                  />
                </td>
                <td className="px-4 py-3 text-right">
                  <Button
                    size="sm"
                    variant="outline"
                    loading={busyId === c.id}
                    onClick={() => toggleStatus(c)}
                  >
                    {c.isActive ? "Suspend" : "Activate"}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
