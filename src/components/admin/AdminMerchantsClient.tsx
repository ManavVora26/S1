"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";

interface ShopRow {
  id: string;
  name: string;
  slug: string;
  city: string;
  approvalStatus: "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
  isActive: boolean;
  isOpen: boolean;
  merchant: {
    businessName: string;
    user: { name: string; email: string; phone: string };
  };
  _count: { products: number; orders: number };
}

export function AdminMerchantsClient({ initialShops }: { initialShops: ShopRow[] }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [shops, setShops] = useState(initialShops);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function updateShop(
    id: string,
    payload: { approvalStatus?: ShopRow["approvalStatus"]; isActive?: boolean }
  ) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/shops/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast({ title: "Update failed", description: json?.error?.message, type: "error" });
        return;
      }

      setShops((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                ...s,
                approvalStatus: json.data.shop.approvalStatus,
                isActive: json.data.shop.isActive,
              }
            : s
        )
      );
      showToast({
        title: "Shop governance updated",
        description: "Action recorded in platform audit log.",
        type: "success",
      });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      {shops.map((shop) => (
        <div
          key={shop.id}
          className="flex flex-col justify-between gap-4 rounded-xl border border-[#EAECF0] bg-white p-5 sm:flex-row sm:items-center"
        >
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-[#101828]">{shop.name}</h2>
              <StatusBadge status={shop.approvalStatus} />
              <StatusBadge
                status={shop.isActive ? "APPROVED" : "SUSPENDED"}
                customLabel={shop.isActive ? "Active" : "Deactivated"}
              />
            </div>
            <p className="text-xs text-[#475467]">
              Merchant: {shop.merchant.businessName} ({shop.merchant.user.name} •{" "}
              {shop.merchant.user.email})
            </p>
            <p className="text-xs text-[#667085]">
              {shop.city} • {shop._count.products} products • {shop._count.orders} orders
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/shop/${shop.slug}`}
              className="inline-flex h-8 items-center gap-1 rounded-md border border-[#D0D5DD] px-3 text-xs font-medium text-[#344054] hover:bg-[#F8FAFC]"
            >
              Storefront <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </Link>
            {shop.approvalStatus !== "APPROVED" && (
              <Button
                size="sm"
                loading={busyId === shop.id}
                onClick={() => updateShop(shop.id, { approvalStatus: "APPROVED", isActive: true })}
              >
                Approve
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              loading={busyId === shop.id}
              onClick={() => updateShop(shop.id, { isActive: !shop.isActive })}
            >
              {shop.isActive ? "Deactivate" : "Activate"}
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
