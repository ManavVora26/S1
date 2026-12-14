"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";

interface InventoryRow {
  id: string;
  name: string;
  sku: string;
  unit: string;
  stock: number;
  isAvailable: boolean;
  inventory: { lowStockThreshold: number } | null;
}

export function MerchantInventoryClient({
  initialProducts,
}: {
  initialProducts: InventoryRow[];
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [rows, setRows] = useState(initialProducts);
  const [draftStock, setDraftStock] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  async function saveStock(row: InventoryRow) {
    const val = Number(draftStock[row.id] ?? row.stock);
    if (!Number.isInteger(val) || val < 0) {
      showToast({ title: "Enter a valid non-negative integer", type: "error" });
      return;
    }

    setSavingId(row.id);
    try {
      const res = await fetch(`/api/merchant/inventory/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stock: val,
          reason: "MERCHANT_INVENTORY_CONSOLE",
          isAvailable: val > 0,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast({
          title: "Stock update failed",
          description: json?.error?.message,
          type: "error",
        });
        return;
      }

      setRows((prev) =>
        prev.map((r) =>
          r.id === row.id
            ? { ...r, stock: json.data.product.stock, isAvailable: json.data.product.isAvailable }
            : r
        )
      );
      showToast({
        title: "Stock updated",
        description: `${row.name}: ${val} unit(s)`,
        type: "success",
      });
      router.refresh();
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="rounded-xl border border-[#EAECF0] bg-white">
      <div
        tabIndex={0}
        role="region"
        aria-label="Inventory management table"
        className="gv-table-region"
      >
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-[#EAECF0] bg-[#F8FAFC] text-xs font-semibold text-[#667085]">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Current Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Adjust Stock</th>
              <th className="px-4 py-3 text-right">Save</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAECF0]">
            {rows.map((r) => {
              const threshold = r.inventory?.lowStockThreshold ?? 5;
              const isLow = r.stock <= threshold;
              return (
                <tr key={r.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#101828]">{r.name}</p>
                    <p className="text-xs text-[#667085]">{r.unit}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-[#475467]">{r.sku}</td>
                  <td className="px-4 py-3 font-bold text-[#101828]">{r.stock}</td>
                  <td className="px-4 py-3">
                    {r.stock === 0 ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3F2] px-2.5 py-0.5 text-xs font-semibold text-[#B42318]">
                        Out of Stock
                      </span>
                    ) : isLow ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FFFAEB] px-2.5 py-0.5 text-xs font-semibold text-[#B54708]">
                        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                        Low Stock
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF3] px-2.5 py-0.5 text-xs font-semibold text-[#067647]">
                        Healthy
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      min="0"
                      aria-label={`Stock quantity for ${r.name}`}
                      value={draftStock[r.id] ?? String(r.stock)}
                      onChange={(e) =>
                        setDraftStock((prev) => ({ ...prev, [r.id]: e.target.value }))
                      }
                      className="h-9 w-24 rounded-lg border border-[#D0D5DD] px-2.5 text-sm"
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      loading={savingId === r.id}
                      onClick={() => saveStock(r)}
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Update
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
