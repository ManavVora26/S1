"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { formatINR } from "@/lib/utils/format";
import { Button } from "@/components/ui/Button";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { EmptyState } from "@/components/ui/StateBlocks";
import { useToast } from "@/components/ui/ToastProvider";

interface ProductRow {
  id: string;
  name: string;
  description: string;
  image: string;
  sku: string;
  pricePaise: number;
  originalPricePaise: number | null;
  stock: number;
  unit: string;
  isAvailable: boolean;
  isActive: boolean;
  categoryId: string;
  category: { id: string; nameEn: string };
}

interface CategoryOption {
  id: string;
  nameEn: string;
}

export function MerchantProductsClient({
  initialProducts,
  categories,
}: {
  initialProducts: ProductRow[];
  categories: CategoryOption[];
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [editing, setEditing] = useState<ProductRow | null>(null);
  const [deleting, setDeleting] = useState<ProductRow | null>(null);
  const [busy, setBusy] = useState(false);

  const [editName, setEditName] = useState("");
  const [editPriceRupees, setEditPriceRupees] = useState("");
  const [editStock, setEditStock] = useState("");
  const [editAvailable, setEditAvailable] = useState(true);
  const [editActive, setEditActive] = useState(true);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = !categoryId || p.categoryId === categoryId;
      const matchQ =
        !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [products, search, categoryId]);

  function openEdit(p: ProductRow) {
    setEditing(p);
    setEditName(p.name);
    setEditPriceRupees(String(p.pricePaise / 100));
    setEditStock(String(p.stock));
    setEditAvailable(p.isAvailable);
    setEditActive(p.isActive);
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/merchant/products/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName,
          priceRupees: Number(editPriceRupees),
          stock: Number(editStock),
          isAvailable: editAvailable,
          isActive: editActive,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast({
          title: "Failed to save changes",
          description: json?.error?.message || "Check fields.",
          type: "error",
        });
        return;
      }

      setProducts((prev) =>
        prev.map((item) => (item.id === editing.id ? json.data.product : item))
      );
      setEditing(null);
      showToast({ title: "Product updated", type: "success" });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/merchant/products/${deleting.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) {
        showToast({ title: "Delete failed", type: "error" });
        return;
      }
      if (json.data.archived) {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === deleting.id ? { ...p, isActive: false, isAvailable: false } : p
          )
        );
        showToast({
          title: "Product archived",
          description: "Kept in history because past orders reference it.",
          type: "info",
        });
      } else {
        setProducts((prev) => prev.filter((p) => p.id !== deleting.id));
        showToast({ title: "Product deleted", type: "success" });
      }
      setDeleting(null);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-xl border border-[#EAECF0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap gap-3">
          <div className="relative flex-1 sm:max-w-xs">
            <label htmlFor="merchant-prod-search" className="sr-only">
              Search products
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]"
              aria-hidden="true"
            />
            <input
              id="merchant-prod-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or SKU..."
              className="h-9 w-full rounded-lg border border-[#D0D5DD] bg-[#F8FAFC] pl-9 pr-3 text-sm"
            />
          </div>

          <select
            aria-label="Filter by category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="h-9 rounded-lg border border-[#D0D5DD] bg-white px-3 text-sm"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nameEn}
              </option>
            ))}
          </select>
        </div>

        <Link
          href="/merchant/products/new"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#101828] px-4 text-xs font-semibold text-white hover:bg-[#1D2939]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Product
        </Link>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No products matched"
          description="Try another search query or add a new item to your shop catalogue."
        />
      ) : (
        <div className="rounded-xl border border-[#EAECF0] bg-white">
          <div
            tabIndex={0}
            role="region"
            aria-label="Merchant product catalogue"
            className="gv-table-region"
          >
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-[#EAECF0] bg-[#F8FAFC] text-xs font-semibold text-[#667085]">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAECF0]">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="h-10 w-10 rounded-lg border border-[#EAECF0] bg-[#F8FAFC] object-contain p-1"
                        />
                        <div>
                          <p className="font-semibold text-[#101828]">{p.name}</p>
                          <p className="text-xs text-[#667085]">{p.unit}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#475467]">
                      {p.category.nameEn}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#475467]">
                      {p.sku}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#101828]">
                      {formatINR(p.pricePaise)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs font-semibold ${
                          p.stock <= 5 ? "text-[#B42318]" : "text-[#101828]"
                        }`}
                      >
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {!p.isActive ? (
                        <span className="rounded-full bg-[#F2F4F7] px-2.5 py-0.5 text-xs font-medium text-[#475467]">
                          Inactive
                        </span>
                      ) : p.isAvailable && p.stock > 0 ? (
                        <span className="rounded-full bg-[#ECFDF3] px-2.5 py-0.5 text-xs font-medium text-[#067647]">
                          Available
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#FEF3F2] px-2.5 py-0.5 text-xs font-medium text-[#B42318]">
                          Unavailable
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          aria-label={`Edit ${p.name}`}
                          className="rounded-md border border-[#EAECF0] p-1.5 text-[#344054] hover:bg-[#F8FAFC]"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(p)}
                          aria-label={`Delete ${p.name}`}
                          className="rounded-md border border-[#EAECF0] p-1.5 text-[#B42318] hover:bg-[#FEF3F2]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      <ModalDialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Edit ${editing?.name ?? "Product"}`}
      >
        <form onSubmit={saveEdit} className="space-y-4">
          <div>
            <label htmlFor="edit-p-name" className="block text-xs font-medium text-[#344054]">
              Product Name
            </label>
            <input
              id="edit-p-name"
              required
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="edit-p-price" className="block text-xs font-medium text-[#344054]">
                Selling Price (₹)
              </label>
              <input
                id="edit-p-price"
                type="number"
                step="0.01"
                min="1"
                required
                value={editPriceRupees}
                onChange={(e) => setEditPriceRupees(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="edit-p-stock" className="block text-xs font-medium text-[#344054]">
                Stock Quantity
              </label>
              <input
                id="edit-p-stock"
                type="number"
                min="0"
                required
                value={editStock}
                onChange={(e) => setEditStock(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-[#344054]">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={editAvailable}
                onChange={(e) => setEditAvailable(e.target.checked)}
                className="accent-[#101828]"
              />
              Available for ordering
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={editActive}
                onChange={(e) => setEditActive(e.target.checked)}
                className="accent-[#101828]"
              />
              Active in storefront
            </label>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={busy}>
              Save Changes
            </Button>
          </div>
        </form>
      </ModalDialog>

      {/* Delete Confirmation Modal */}
      <ModalDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Remove product?"
        description="If historical orders include this item, it will be safely archived instead of hard-deleted."
      >
        <p className="text-sm text-[#475467]">
          Confirm removing <strong>{deleting?.name}</strong> (SKU: {deleting?.sku}).
        </p>
        <div className="mt-5 flex justify-end gap-2.5">
          <Button variant="outline" onClick={() => setDeleting(null)}>
            Cancel
          </Button>
          <Button variant="danger" loading={busy} onClick={confirmDelete}>
            Confirm Remove
          </Button>
        </div>
      </ModalDialog>
    </div>
  );
}
