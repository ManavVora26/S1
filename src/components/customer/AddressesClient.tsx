"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";

interface AddressRow {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  addressLine1: string;
  landmark: string | null;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export function AddressesClient({ initialAddresses }: { initialAddresses: AddressRow[] }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [addresses, setAddresses] = useState(initialAddresses);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [label, setLabel] = useState("Home");
  const [recipientName, setRecipientName] = useState("Aarav Shah");
  const [phone, setPhone] = useState("9876543210");
  const [addressLine1, setAddressLine1] = useState("");
  const [landmark, setLandmark] = useState("");
  const [city, setCity] = useState("Surendranagar");
  const [pincode, setPincode] = useState("363001");

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label,
          recipientName,
          phone,
          addressLine1,
          landmark,
          city,
          state: "Gujarat",
          pincode,
          isDefault: addresses.length === 0,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast({
          title: "Invalid address",
          description: json?.error?.message || "Check fields and retry.",
          type: "error",
        });
        return;
      }
      setAddresses((prev) => [json.data.address, ...prev]);
      setAddressLine1("");
      setLandmark("");
      setShowForm(false);
      showToast({ title: "Address saved", type: "success" });
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/addresses/${id}`, { method: "DELETE" });
    if (res.ok) {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      showToast({ title: "Address removed", type: "info" });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={() => setShowForm((v) => !v)} size="sm">
          <Plus className="h-4 w-4" aria-hidden="true" />
          {showForm ? "Cancel" : "Add New Address"}
        </Button>
      </div>

      {showForm && (
        <form
          onSubmit={handleAdd}
          className="grid gap-4 rounded-xl border border-[#EAECF0] bg-white p-5 sm:grid-cols-2"
        >
          <div>
            <label htmlFor="addr-label" className="block text-xs font-medium text-[#344054]">
              Label (Home / Office)
            </label>
            <input
              id="addr-label"
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="addr-name" className="block text-xs font-medium text-[#344054]">
              Recipient Name
            </label>
            <input
              id="addr-name"
              required
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="addr-phone" className="block text-xs font-medium text-[#344054]">
              Mobile Number
            </label>
            <input
              id="addr-phone"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="addr-pin" className="block text-xs font-medium text-[#344054]">
              Pincode
            </label>
            <input
              id="addr-pin"
              required
              inputMode="numeric"
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="addr-line1" className="block text-xs font-medium text-[#344054]">
              Street Address
            </label>
            <input
              id="addr-line1"
              required
              value={addressLine1}
              onChange={(e) => setAddressLine1(e.target.value)}
              placeholder="House no., Society, Road"
              className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="addr-landmark" className="block text-xs font-medium text-[#344054]">
              Landmark
            </label>
            <input
              id="addr-landmark"
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="addr-city" className="block text-xs font-medium text-[#344054]">
              City
            </label>
            <input
              id="addr-city"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" loading={saving}>
              Save Address
            </Button>
          </div>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {addresses.map((addr) => (
          <div
            key={addr.id}
            className="flex items-start justify-between gap-3 rounded-xl border border-[#EAECF0] bg-white p-5"
          >
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-[#0284C7]" aria-hidden="true" />
              <div className="text-xs">
                <p className="font-bold text-[#101828]">
                  {addr.label} {addr.isDefault && "(Default)"}
                </p>
                <p className="mt-1 font-medium text-[#344054]">
                  {addr.recipientName} • {addr.phone}
                </p>
                <p className="mt-0.5 text-[#475467]">{addr.addressLine1}</p>
                {addr.landmark && <p className="text-[#667085]">Landmark: {addr.landmark}</p>}
                <p className="text-[#667085]">
                  {addr.city}, {addr.state} {addr.pincode}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(addr.id)}
              aria-label={`Delete ${addr.label} address`}
              className="rounded p-1.5 text-[#667085] hover:bg-[#FEF3F2] hover:text-[#B42318]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
