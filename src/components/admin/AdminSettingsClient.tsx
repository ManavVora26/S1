"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";

export function AdminSettingsClient({
  initialPricing,
}: {
  initialPricing: {
    baseDeliveryFeePaise: number;
    defaultMinimumOrderPaise: number;
    freeDeliveryThresholdPaise: number;
  };
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [baseDeliveryFeeRupees, setBaseFee] = useState(
    String(initialPricing.baseDeliveryFeePaise / 100)
  );
  const [defaultMinimumOrderRupees, setMinOrder] = useState(
    String(initialPricing.defaultMinimumOrderPaise / 100)
  );
  const [freeDeliveryThresholdRupees, setFreeThreshold] = useState(
    String(initialPricing.freeDeliveryThresholdPaise / 100)
  );
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          baseDeliveryFeeRupees: Number(baseDeliveryFeeRupees),
          defaultMinimumOrderRupees: Number(defaultMinimumOrderRupees),
          freeDeliveryThresholdRupees: Number(freeDeliveryThresholdRupees),
        }),
      });
      if (res.ok) {
        showToast({
          title: "Platform pricing updated",
          description: "Change logged in AuditLog.",
          type: "success",
        });
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSave}
      className="space-y-4 rounded-xl border border-[#EAECF0] bg-white p-6"
    >
      <div>
        <h2 className="text-base font-bold text-[#101828]">
          Configurable Demo Delivery Pricing
        </h2>
        <p className="mt-1 text-xs text-[#667085]">
          Sample pilot values for Surendranagar demonstration — not final commercial pricing.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="adm-fee" className="block text-xs font-medium text-[#344054]">
            Base Delivery Fee (₹)
          </label>
          <input
            id="adm-fee"
            type="number"
            min="0"
            value={baseDeliveryFeeRupees}
            onChange={(e) => setBaseFee(e.target.value)}
            className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
          />
        </div>
        <div>
          <label htmlFor="adm-min" className="block text-xs font-medium text-[#344054]">
            Default Minimum Order (₹)
          </label>
          <input
            id="adm-min"
            type="number"
            min="0"
            value={defaultMinimumOrderRupees}
            onChange={(e) => setMinOrder(e.target.value)}
            className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
          />
        </div>
        <div>
          <label htmlFor="adm-free" className="block text-xs font-medium text-[#344054]">
            Free Delivery Threshold (₹)
          </label>
          <input
            id="adm-free"
            type="number"
            min="0"
            value={freeDeliveryThresholdRupees}
            onChange={(e) => setFreeThreshold(e.target.value)}
            className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
          />
        </div>
      </div>

      <Button type="submit" loading={saving}>
        <Save className="h-4 w-4" aria-hidden="true" />
        Save Platform Settings
      </Button>
    </form>
  );
}
