"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/StateBlocks";
import { useToast } from "@/components/ui/ToastProvider";

const IMAGE_PRESETS = [
  { label: "Grocery Pouch", path: "/images/products/tata-salt-1kg.svg" },
  { label: "Cooking Oil / Bottle", path: "/images/products/fortune-sunlite-oil.svg" },
  { label: "Dairy Pack", path: "/images/products/amul-taaza-milk.svg" },
  { label: "Notebook / Stationery", path: "/images/products/classmate-notebook.svg" },
  { label: "Home Cleaner", path: "/images/products/vim-dishwash-gel.svg" },
  { label: "Snacks Pack", path: "/images/products/balaji-masala-wafer.svg" },
  { label: "Beverage Pack", path: "/images/products/tata-tea-gold-250g.svg" },
];

export function NewProductClient({
  categories,
}: {
  categories: { id: string; nameEn: string }[];
}) {
  const router = useRouter();
  const { showToast } = useToast();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [sku, setSku] = useState(`NDS-NEW-${String(Date.now()).slice(-3)}`);
  const [priceRupees, setPriceRupees] = useState("");
  const [originalPriceRupees, setOriginalPriceRupees] = useState("");
  const [stock, setStock] = useState("20");
  const [unit, setUnit] = useState("500 g");
  const [image, setImage] = useState(IMAGE_PRESETS[0].path);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSaving(true);
    try {
      const res = await fetch("/api/merchant/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          categoryId,
          sku,
          priceRupees: Number(priceRupees),
          originalPriceRupees: originalPriceRupees ? Number(originalPriceRupees) : null,
          stock: Number(stock),
          unit,
          image,
          isAvailable: true,
          isActive: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json?.error?.message || "Could not create product.");
        return;
      }

      showToast({
        title: "Product created",
        description: `${name} is now live on your storefront.`,
        type: "success",
      });
      router.push("/merchant/products");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        href="/merchant/products"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475467] hover:text-[#101828]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Products
      </Link>

      {errorMsg && <ErrorBanner message={errorMsg} />}

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-[#EAECF0] bg-white p-6"
      >
        <div>
          <label htmlFor="np-name" className="block text-xs font-medium text-[#344054]">
            Product Name *
          </label>
          <input
            id="np-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Amul Butter Pasteurised"
            className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
          />
        </div>

        <div>
          <label htmlFor="np-desc" className="block text-xs font-medium text-[#344054]">
            Description *
          </label>
          <textarea
            id="np-desc"
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Clear product details, pack contents, and usage"
            className="mt-1 w-full rounded-lg border border-[#D0D5DD] p-3 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="np-cat" className="block text-xs font-medium text-[#344054]">
              Category *
            </label>
            <select
              id="np-cat"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] bg-white px-3 text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameEn}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="np-sku" className="block text-xs font-medium text-[#344054]">
              SKU *
            </label>
            <input
              id="np-sku"
              required
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 font-mono text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="np-price" className="block text-xs font-medium text-[#344054]">
              Selling Price (₹) *
            </label>
            <input
              id="np-price"
              type="number"
              step="0.01"
              min="1"
              required
              value={priceRupees}
              onChange={(e) => setPriceRupees(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="np-mrp" className="block text-xs font-medium text-[#344054]">
              Original MRP (₹, optional)
            </label>
            <input
              id="np-mrp"
              type="number"
              step="0.01"
              min="0"
              value={originalPriceRupees}
              onChange={(e) => setOriginalPriceRupees(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="np-stock" className="block text-xs font-medium text-[#344054]">
              Initial Stock Quantity *
            </label>
            <input
              id="np-stock"
              type="number"
              min="0"
              required
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="np-unit" className="block text-xs font-medium text-[#344054]">
              Pack Unit *
            </label>
            <input
              id="np-unit"
              required
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="e.g., 500 g, 1 L, Pack of 4"
              className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="np-img" className="block text-xs font-medium text-[#344054]">
            Demo Product Artwork
          </label>
          <select
            id="np-img"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] bg-white px-3 text-sm"
          >
            {IMAGE_PRESETS.map((p) => (
              <option key={p.path} value={p.path}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Link
            href="/merchant/products"
            className="inline-flex h-10 items-center rounded-lg border border-[#D0D5DD] px-4 text-sm font-medium text-[#344054]"
          >
            Cancel
          </Link>
          <Button type="submit" loading={saving}>
            Create Product
          </Button>
        </div>
      </form>
    </div>
  );
}
