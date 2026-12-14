"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";

export function ProductDetailActions({
  productId,
  productName,
  maxStock,
  isAvailable,
  isAuthenticatedCustomer,
}: {
  productId: string;
  productName: string;
  maxStock: number;
  isAvailable: boolean;
  isAuthenticatedCustomer: boolean;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState(false);

  async function addToCart() {
    if (!isAuthenticatedCustomer) {
      router.push("/login");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/cart/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity, replaceCart: false }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast({
          title: "Cannot add to cart",
          description: json?.error?.message || "Please try again.",
          type: "error",
        });
        return;
      }
      showToast({
        title: "Added to cart",
        description: `${quantity} × ${productName}`,
        type: "success",
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="inline-flex items-center rounded-lg border border-[#D0D5DD] bg-white">
        <button
          type="button"
          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          disabled={!isAvailable || quantity <= 1}
          aria-label="Decrease quantity"
          className="flex h-10 w-10 items-center justify-center text-[#344054] hover:bg-[#F8FAFC] disabled:opacity-40"
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>
        <span className="min-w-10 text-center text-sm font-semibold">{quantity}</span>
        <button
          type="button"
          onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
          disabled={!isAvailable || quantity >= maxStock}
          aria-label="Increase quantity"
          className="flex h-10 w-10 items-center justify-center text-[#344054] hover:bg-[#F8FAFC] disabled:opacity-40"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <Button
        variant="primary"
        size="lg"
        loading={busy}
        disabled={!isAvailable}
        onClick={addToCart}
      >
        <ShoppingCart className="h-4 w-4" aria-hidden="true" />
        {isAvailable ? "Add to Cart" : "Out of Stock"}
      </Button>
    </div>
  );
}
