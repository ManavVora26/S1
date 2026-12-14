"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Clock,
  Phone,
  Share2,
  Check,
  Search,
  ShoppingCart,
  Star,
} from "lucide-react";
import { ProductCard, type ProductCardData } from "./ProductCard";
import { WhatsAppDemoPreview } from "./DemoWidgets";
import { formatINR } from "@/lib/utils/format";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/StateBlocks";
import { useToast } from "@/components/ui/ToastProvider";

interface StorefrontShop {
  id: string;
  name: string;
  slug: string;
  description: string;
  logo: string | null;
  coverImage: string | null;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  openingHours: unknown;
  isOpen: boolean;
  minimumOrderPaise: number;
  deliveryFeePaise: number;
  freeDeliveryThresholdPaise: number;
  deliveryRangeKm: number;
  preparationMinutes: number;
  deliveryAvailable: boolean;
  scheduledDeliveryAvailable: boolean;
}

interface StorefrontCategory {
  id: string;
  slug: string;
  nameEn: string;
  nameHi: string;
  nameGu: string;
}

export function StorefrontView({
  shop,
  products,
  categories,
  cartQtyMap,
  cartItemIdMap,
  cartCount,
  isAuthenticatedCustomer,
  isPublicStandalone = false,
}: {
  shop: StorefrontShop;
  products: ProductCardData[];
  categories: StorefrontCategory[];
  cartQtyMap: Record<string, number>;
  cartItemIdMap: Record<string, string>;
  cartCount: number;
  isAuthenticatedCustomer: boolean;
  isPublicStandalone?: boolean;
}) {
  const { showToast } = useToast();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [copied, setCopied] = useState(false);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const catMatch =
        selectedCategory === "all" || p.category?.slug === selectedCategory;
      const q = search.trim().toLowerCase();
      const qMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [products, selectedCategory, search]);

  async function handleShare() {
    const shareUrl = `${window.location.origin}/shop/${shop.slug}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: shop.name,
          text: `Shop online from ${shop.name} in ${shop.city}`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      showToast({
        title: "Storefront link copied",
        description: shareUrl,
        type: "success",
      });
      setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast({
        title: "Share URL",
        description: shareUrl,
        type: "info",
      });
    }
  }

  return (
    <div className="space-y-6">
      {/* Shop Cover & Branding Card */}
      <section className="overflow-hidden rounded-2xl border border-[#EAECF0] bg-white">
        <div className="relative h-44 w-full bg-[#101828] sm:h-56">
          <img
            src={shop.coverImage || "/images/shop/demo-store-cover.svg"}
            alt={`${shop.name} cover`}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="flex items-start gap-4">
              <img
                src={shop.logo || "/images/shop/demo-store-logo.svg"}
                alt={`${shop.name} logo`}
                className="-mt-12 h-16 w-16 rounded-xl border-2 border-white bg-white shadow-sm sm:h-20 sm:w-20"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold text-[#101828] sm:text-3xl">
                    {shop.name}
                  </h1>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      shop.isOpen
                        ? "bg-[#ECFDF3] text-[#067647]"
                        : "bg-[#FEF3F2] text-[#B42318]"
                    }`}
                  >
                    {shop.isOpen ? "Open Now" : "Closed for Immediate"}
                  </span>
                </div>
                <p className="mt-1.5 max-w-2xl text-sm text-[#475467]">
                  {shop.description}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleShare}>
                {copied ? (
                  <Check className="h-4 w-4 text-[#12B76A]" aria-hidden="true" />
                ) : (
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                )}
                {copied ? "Link Copied" : "Share Store"}
              </Button>
              {isPublicStandalone && (
                <Link
                  href="/customer/cart"
                  className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#101828] px-3 text-xs font-semibold text-white hover:bg-[#1D2939]"
                >
                  <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
                  Cart ({cartCount})
                </Link>
              )}
            </div>
          </div>

          <div className="mt-5 grid gap-3 border-t border-[#EAECF0] pt-4 text-xs text-[#475467] sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-[#0284C7]" aria-hidden="true" />
              <span>{shop.address}, {shop.city} {shop.pincode}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0 text-[#0284C7]" aria-hidden="true" />
              <span>Mon–Sat 08:00–21:30 • Prep ~{shop.preparationMinutes} mins</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-[#0284C7]" aria-hidden="true" />
              <span>{shop.phone}</span>
            </div>
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 shrink-0 text-[#F79009]" aria-hidden="true" />
              <span>
                Min order {formatINR(shop.minimumOrderPaise)} • Delivery {formatINR(shop.deliveryFeePaise)} (Free above {formatINR(shop.freeDeliveryThresholdPaise)})
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Search + Category Filter Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#EAECF0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <label htmlFor="storefront-search" className="sr-only">
            Search products in {shop.name}
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]"
            aria-hidden="true"
          />
          <input
            id="storefront-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter store catalogue..."
            className="h-9 w-full rounded-lg border border-[#D0D5DD] bg-[#F8FAFC] pl-9 pr-3 text-sm text-[#101828] focus:border-[#38BDF8] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Product categories">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              selectedCategory === "all"
                ? "bg-[#101828] text-white"
                : "bg-[#F8FAFC] text-[#475467] hover:bg-[#EAECF0]"
            }`}
          >
            All ({products.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                selectedCategory === cat.slug
                  ? "bg-[#101828] text-white"
                  : "bg-[#F8FAFC] text-[#475467] hover:bg-[#EAECF0]"
              }`}
            >
              {cat.nameEn}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No matching products found"
          description="Try clearing your search filter or browsing another category in this shop."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setSearch("");
                setSelectedCategory("all");
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              initialCartQty={cartQtyMap[product.id] ?? 0}
              cartItemId={cartItemIdMap[product.id]}
              isAuthenticatedCustomer={isAuthenticatedCustomer}
              detailHrefBase="/customer/product"
            />
          ))}
        </div>
      )}

      {/* WhatsApp Store Link Demo */}
      <WhatsAppDemoPreview shopSlug={shop.slug} />
    </div>
  );
}
