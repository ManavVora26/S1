"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/StateBlocks";
import { useToast } from "@/components/ui/ToastProvider";

interface ShopConfig {
  id: string;
  name: string;
  slug: string;
  description: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
  isOpen: boolean;
  deliveryAvailable: boolean;
  scheduledDeliveryAvailable: boolean;
  minimumOrderPaise: number;
  deliveryFeePaise: number;
  freeDeliveryThresholdPaise: number;
  deliveryRangeKm: number;
  preparationMinutes: number;
}

export function MerchantStoreClient({ initialShop }: { initialShop: ShopConfig }) {
  const router = useRouter();
  const { showToast } = useToast();

  const [name, setName] = useState(initialShop.name);
  const [description, setDescription] = useState(initialShop.description);
  const [phone, setPhone] = useState(initialShop.phone);
  const [address, setAddress] = useState(initialShop.address);
  const [city, setCity] = useState(initialShop.city);
  const [pincode, setPincode] = useState(initialShop.pincode);
  const [isOpen, setIsOpen] = useState(initialShop.isOpen);
  const [deliveryAvailable, setDeliveryAvailable] = useState(initialShop.deliveryAvailable);
  const [scheduledDeliveryAvailable, setScheduledDeliveryAvailable] = useState(
    initialShop.scheduledDeliveryAvailable
  );
  const [minimumOrderRupees, setMinimumOrderRupees] = useState(
    String(initialShop.minimumOrderPaise / 100)
  );
  const [deliveryFeeRupees, setDeliveryFeeRupees] = useState(
    String(initialShop.deliveryFeePaise / 100)
  );
  const [freeDeliveryThresholdRupees, setFreeDeliveryThresholdRupees] = useState(
    String(initialShop.freeDeliveryThresholdPaise / 100)
  );
  const [deliveryRangeKm, setDeliveryRangeKm] = useState(
    String(initialShop.deliveryRangeKm)
  );
  const [preparationMinutes, setPreparationMinutes] = useState(
    String(initialShop.preparationMinutes)
  );

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSaving(true);
    try {
      const res = await fetch("/api/merchant/store", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          phone,
          address,
          city,
          pincode,
          isOpen,
          deliveryAvailable,
          scheduledDeliveryAvailable,
          minimumOrderRupees: Number(minimumOrderRupees),
          deliveryFeeRupees: Number(deliveryFeeRupees),
          freeDeliveryThresholdRupees: Number(freeDeliveryThresholdRupees),
          deliveryRangeKm: Number(deliveryRangeKm),
          preparationMinutes: Number(preparationMinutes),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json?.error?.message || "Failed to update store settings.");
        return;
      }

      showToast({
        title: "Storefront updated",
        description: "Changes are live on your public store website.",
        type: "success",
      });
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#B2DDFF] bg-[#EFF8FF] p-4">
        <div className="text-xs text-[#175CD3]">
          <p className="font-semibold">Public Storefront URL</p>
          <p className="mt-0.5 font-mono">/shop/{initialShop.slug}</p>
        </div>
        <Link
          href={`/shop/${initialShop.slug}`}
          target="_blank"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#101828] px-4 text-xs font-semibold text-white hover:bg-[#1D2939]"
        >
          Preview Public Website
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {errorMsg && <ErrorBanner message={errorMsg} />}

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl border border-[#EAECF0] bg-white p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="st-name" className="block text-xs font-medium text-[#344054]">
              Store Name *
            </label>
            <input
              id="st-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="st-phone" className="block text-xs font-medium text-[#344054]">
              Store Phone *
            </label>
            <input
              id="st-phone"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="st-desc" className="block text-xs font-medium text-[#344054]">
            Store Description *
          </label>
          <textarea
            id="st-desc"
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#D0D5DD] p-3 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label htmlFor="st-addr" className="block text-xs font-medium text-[#344054]">
              Shop Address *
            </label>
            <input
              id="st-addr"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="st-pin" className="block text-xs font-medium text-[#344054]">
              Pincode *
            </label>
            <input
              id="st-pin"
              required
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <label htmlFor="st-min" className="block text-xs font-medium text-[#344054]">
              Min Order (₹)
            </label>
            <input
              id="st-min"
              type="number"
              min="0"
              value={minimumOrderRupees}
              onChange={(e) => setMinimumOrderRupees(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="st-fee" className="block text-xs font-medium text-[#344054]">
              Delivery Fee (₹)
            </label>
            <input
              id="st-fee"
              type="number"
              min="0"
              value={deliveryFeeRupees}
              onChange={(e) => setDeliveryFeeRupees(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="st-free" className="block text-xs font-medium text-[#344054]">
              Free Delivery Above (₹)
            </label>
            <input
              id="st-free"
              type="number"
              min="0"
              value={freeDeliveryThresholdRupees}
              onChange={(e) => setFreeDeliveryThresholdRupees(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="st-prep" className="block text-xs font-medium text-[#344054]">
              Prep Time (mins)
            </label>
            <input
              id="st-prep"
              type="number"
              min="5"
              value={preparationMinutes}
              onChange={(e) => setPreparationMinutes(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="st-city" className="block text-xs font-medium text-[#344054]">
              City
            </label>
            <input
              id="st-city"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="st-range" className="block text-xs font-medium text-[#344054]">
              Delivery Range (km)
            </label>
            <input
              id="st-range"
              type="number"
              min="1"
              value={deliveryRangeKm}
              onChange={(e) => setDeliveryRangeKm(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 border-t border-[#EAECF0] pt-4 text-sm text-[#344054]">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isOpen}
              onChange={(e) => setIsOpen(e.target.checked)}
              className="accent-[#101828]"
            />
            Store currently open for immediate orders
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={deliveryAvailable}
              onChange={(e) => setDeliveryAvailable(e.target.checked)}
              className="accent-[#101828]"
            />
            Delivery enabled
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={scheduledDeliveryAvailable}
              onChange={(e) => setScheduledDeliveryAvailable(e.target.checked)}
              className="accent-[#101828]"
            />
            Scheduled delivery slots enabled
          </label>
        </div>

        <div className="flex justify-end">
          <Button type="submit" loading={saving}>
            <Save className="h-4 w-4" aria-hidden="true" />
            Save Storefront Settings
          </Button>
        </div>
      </form>
    </div>
  );
}
