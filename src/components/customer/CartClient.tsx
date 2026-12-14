"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus, Trash2, ArrowRight, ShoppingCart, Store } from "lucide-react";
import { formatINR } from "@/lib/utils/format";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/StateBlocks";
import { useToast } from "@/components/ui/ToastProvider";

interface CartItemView {
  id: string;
  productId: string;
  quantity: number;
  lineTotalPaise: number;
  product: {
    id: string;
    name: string;
    image: string;
    unit: string;
    pricePaise: number;
    stock: number;
    isAvailable: boolean;
  };
}

interface CartViewData {
  shop: {
    id: string;
    name: string;
    slug: string;
    minimumOrderPaise: number;
    deliveryFeePaise: number;
    freeDeliveryThresholdPaise: number;
  } | null;
  items: CartItemView[];
  itemCount: number;
  quote: {
    subtotalPaise: number;
    deliveryFeePaise: number;
    totalPaise: number;
    meetsMinimumOrder: boolean;
    freeDeliveryApplied: boolean;
    amountNeededForFreeDeliveryPaise: number;
  };
}

export function CartClient({ initialCart }: { initialCart: CartViewData }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [cart, setCart] = useState<CartViewData>(initialCart);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function updateQuantity(itemId: string, nextQty: number) {
    setBusyId(itemId);
    try {
      const res = await fetch(`/api/cart/items/${itemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: nextQty }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast({
          title: "Update failed",
          description: json?.error?.message || "Could not update quantity.",
          type: "error",
        });
        return;
      }
      setCart(json.data.cart);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function clearCart() {
    setBusyId("clear");
    try {
      const res = await fetch("/api/cart", { method: "DELETE" });
      const json = await res.json();
      if (res.ok) {
        setCart(json.data.cart);
        showToast({ title: "Cart cleared", type: "info" });
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  if (!cart.shop || cart.items.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingCart className="h-6 w-6" aria-hidden="true" />}
        title="Your shopping cart is empty"
        description="Explore Neighbourhood Demo Store in Surendranagar and add groceries, snacks, or daily essentials."
        action={
          <Link
            href="/customer"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#101828] px-5 text-sm font-semibold text-white hover:bg-[#1D2939]"
          >
            Continue Shopping
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-8">
        <div className="flex items-center justify-between rounded-xl border border-[#EAECF0] bg-white px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <Store className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[#101828]">
                {cart.shop.name}
              </p>
              <p className="text-xs text-[#667085]">
                Single-shop order • Prices verified on server
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            loading={busyId === "clear"}
            onClick={clearCart}
            className="text-[#B42318]"
          >
            Clear Cart
          </Button>
        </div>

        <div className="divide-y divide-[#EAECF0] rounded-xl border border-[#EAECF0] bg-white">
          {cart.items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5"
            >
              <div className="flex items-center gap-4">
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="h-16 w-16 rounded-lg border border-[#EAECF0] bg-[#F8FAFC] object-contain p-1"
                />
                <div>
                  <Link
                    href={`/customer/product/${item.product.id}`}
                    className="text-sm font-semibold text-[#101828] hover:text-[#0284C7]"
                  >
                    {item.product.name}
                  </Link>
                  <p className="text-xs text-[#667085]">
                    {item.product.unit} • {formatINR(item.product.pricePaise)} each
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="inline-flex items-center rounded-lg border border-[#D0D5DD]">
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    aria-label={`Decrease quantity for ${item.product.name}`}
                    className="flex h-8 w-8 items-center justify-center hover:bg-[#F8FAFC] cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span className="min-w-8 text-center text-xs font-semibold">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    disabled={busyId === item.id || item.quantity >= item.product.stock}
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    aria-label={`Increase quantity for ${item.product.name}`}
                    className="flex h-8 w-8 items-center justify-center hover:bg-[#F8FAFC] cursor-pointer disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <span className="min-w-16 text-right text-sm font-bold text-[#101828]">
                  {formatINR(item.lineTotalPaise)}
                </span>

                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => updateQuantity(item.id, 0)}
                  aria-label={`Remove ${item.product.name}`}
                  className="rounded p-1.5 text-[#667085] hover:bg-[#FEF3F2] hover:text-[#B42318]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <aside className="lg:col-span-4">
        <div className="sticky top-24 rounded-xl border border-[#EAECF0] bg-white p-5">
          <h2 className="text-lg font-bold text-[#101828]">Order Summary</h2>

          <div className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between text-[#475467]">
              <span>Subtotal ({cart.itemCount} items)</span>
              <span className="font-medium text-[#101828]">
                {formatINR(cart.quote.subtotalPaise)}
              </span>
            </div>
            <div className="flex justify-between text-[#475467]">
              <span>Delivery Fee (Demo)</span>
              <span className="font-medium text-[#101828]">
                {cart.quote.freeDeliveryApplied
                  ? "FREE"
                  : formatINR(cart.quote.deliveryFeePaise)}
              </span>
            </div>
            <div className="flex justify-between border-t border-[#EAECF0] pt-3 text-base font-bold text-[#101828]">
              <span>Total</span>
              <span>{formatINR(cart.quote.totalPaise)}</span>
            </div>
          </div>

          {!cart.quote.freeDeliveryApplied &&
            cart.quote.amountNeededForFreeDeliveryPaise > 0 && (
              <p className="mt-3 rounded-lg bg-[#EFF8FF] px-3 py-2 text-xs text-[#175CD3]">
                Add {formatINR(cart.quote.amountNeededForFreeDeliveryPaise)} more for free delivery.
              </p>
            )}

          {!cart.quote.meetsMinimumOrder && (
            <p className="mt-3 rounded-lg border border-[#FECDCA] bg-[#FEF3F2] px-3 py-2 text-xs text-[#B42318]">
              Minimum order for {cart.shop.name} is{" "}
              {formatINR(cart.shop.minimumOrderPaise)}.
            </p>
          )}

          <div className="mt-5 space-y-2.5">
            {cart.quote.meetsMinimumOrder ? (
              <Link
                href="/customer/checkout"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#101828] px-4 text-sm font-semibold text-white hover:bg-[#1D2939]"
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <Button disabled className="w-full" size="lg">
                Proceed to Checkout
              </Button>
            )}
            <Link
              href={`/customer/shop/${cart.shop.slug}`}
              className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-[#D0D5DD] bg-white px-4 text-xs font-semibold text-[#344054] hover:bg-[#F8FAFC]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
