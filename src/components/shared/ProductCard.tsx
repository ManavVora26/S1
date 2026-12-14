"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Minus, ShoppingBag } from "lucide-react";
import { formatINR } from "@/lib/utils/format";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";
import { ModalDialog } from "@/components/ui/ModalDialog";

export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  pricePaise: number;
  originalPricePaise: number | null;
  stock: number;
  unit: string;
  isAvailable: boolean;
  category?: { nameEn: string; slug: string };
  shop?: { id: string; name: string; slug: string };
}

export function ProductCard({
  product,
  initialCartQty = 0,
  cartItemId,
  isAuthenticatedCustomer,
  detailHrefBase = "/customer/product",
  onCartUpdated,
}: {
  product: ProductCardData;
  initialCartQty?: number;
  cartItemId?: string;
  isAuthenticatedCustomer: boolean;
  detailHrefBase?: string;
  onCartUpdated?: () => void;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [busy, setBusy] = useState(false);
  const [qty, setQty] = useState(initialCartQty);
  const [itemId, setItemId] = useState(cartItemId);
  const [conflictShopName, setConflictShopName] = useState<string | null>(null);

  const outOfStock = !product.isAvailable || product.stock <= 0;

  async function handleAdd(replaceCart = false) {
    if (!isAuthenticatedCustomer) {
      showToast({
        title: "Customer login required",
        description: "Sign in as the demo customer to add items to your cart.",
        type: "info",
      });
      router.push("/login");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/cart/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, quantity: 1, replaceCart }),
      });
      const json = await res.json();

      if (res.status === 409 && json?.error?.code === "DIFFERENT_SHOP_CART") {
        setConflictShopName(json.error.details?.currentShopName || "another shop");
        return;
      }

      if (!res.ok) {
        showToast({
          title: "Could not add item",
          description: json?.error?.message || "Please try again.",
          type: "error",
        });
        return;
      }

      const matched = json.data?.cart?.items?.find(
        (i: { productId: string; id: string; quantity: number }) =>
          i.productId === product.id
      );
      setQty(matched?.quantity ?? qty + 1);
      setItemId(matched?.id);
      setConflictShopName(null);
      showToast({
        title: "Added to cart",
        description: `${product.name} (${product.unit})`,
        type: "success",
      });
      onCartUpdated?.();
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleQuantityChange(nextQty: number) {
    if (!itemId) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/cart/items/${itemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: nextQty }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast({
          title: "Stock limit reached",
          description: json?.error?.message || "Cannot update quantity.",
          type: "error",
        });
        return;
      }

      setQty(Math.max(0, nextQty));
      if (nextQty <= 0) setItemId(undefined);
      onCartUpdated?.();
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <article className="flex flex-col overflow-hidden rounded-xl border border-[#EAECF0] bg-white transition-shadow hover:shadow-sm">
        <Link
          href={`${detailHrefBase}/${product.id}`}
          className="relative block aspect-[4/3] w-full overflow-hidden bg-[#F8FAFC]"
        >
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-contain p-2"
            loading="lazy"
          />
          {outOfStock && (
            <span className="absolute left-2.5 top-2.5 rounded-full bg-[#101828]/85 px-2.5 py-0.5 text-[11px] font-medium text-white">
              Out of stock
            </span>
          )}
          {!outOfStock && product.stock <= 5 && (
            <span className="absolute left-2.5 top-2.5 rounded-full border border-[#FEDF89] bg-[#FFFAEB] px-2.5 py-0.5 text-[11px] font-semibold text-[#B54708]">
              Only {product.stock} left
            </span>
          )}
        </Link>

        <div className="flex flex-1 flex-col p-4">
          <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-[#667085]">
            <span>{product.category?.nameEn ?? "Essentials"}</span>
            <span>{product.unit}</span>
          </div>

          <Link
            href={`${detailHrefBase}/${product.id}`}
            className="mt-1 line-clamp-2 text-sm font-semibold text-[#101828] hover:text-[#0284C7]"
          >
            {product.name}
          </Link>

          <p className="mt-1 line-clamp-2 text-xs text-[#667085]">
            {product.description}
          </p>

          <div className="mt-auto flex items-center justify-between gap-2 pt-4">
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-bold text-[#101828]">
                {formatINR(product.pricePaise)}
              </span>
              {product.originalPricePaise && product.originalPricePaise > product.pricePaise && (
                <span className="text-xs text-[#667085] line-through">
                  {formatINR(product.originalPricePaise)}
                </span>
              )}
            </div>

            {qty > 0 && itemId ? (
              <div className="inline-flex items-center rounded-lg border border-[#101828] bg-[#101828] text-white">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleQuantityChange(qty - 1)}
                  aria-label={`Decrease quantity of ${product.name}`}
                  className="flex h-8 w-8 items-center justify-center hover:bg-[#1D2939] rounded-l-lg cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="min-w-7 text-center text-xs font-semibold">{qty}</span>
                <button
                  type="button"
                  disabled={busy || qty >= product.stock}
                  onClick={() => handleQuantityChange(qty + 1)}
                  aria-label={`Increase quantity of ${product.name}`}
                  className="flex h-8 w-8 items-center justify-center hover:bg-[#1D2939] rounded-r-lg cursor-pointer disabled:opacity-50"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <Button
                variant="primary"
                size="sm"
                loading={busy}
                disabled={outOfStock}
                onClick={() => handleAdd(false)}
              >
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                {outOfStock ? "Unavailable" : "Add"}
              </Button>
            )}
          </div>
        </div>
      </article>

      <ModalDialog
        open={Boolean(conflictShopName)}
        onClose={() => setConflictShopName(null)}
        title="Replace items in your cart?"
        description="For this demo, each order supports items from a single neighbourhood shop."
      >
        <p className="text-sm text-[#475467]">
          Your cart currently contains items from <strong>{conflictShopName}</strong>.
          Would you like to clear that cart and add <strong>{product.name}</strong> instead?
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <Button variant="outline" onClick={() => setConflictShopName(null)}>
            Keep Existing Cart
          </Button>
          <Button variant="primary" loading={busy} onClick={() => handleAdd(true)}>
            Replace Cart & Add
          </Button>
        </div>
      </ModalDialog>
    </>
  );
}
