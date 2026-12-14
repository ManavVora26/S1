"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MapPin,
  Clock,
  CalendarClock,
  Wallet,
  Smartphone,
  CreditCard,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";
import {
  formatINR,
  getAvailableScheduleDates,
  SCHEDULED_SLOTS,
} from "@/lib/utils/format";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/StateBlocks";
import { useToast } from "@/components/ui/ToastProvider";

interface SavedAddress {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  addressLine1: string;
  landmark: string | null;
  city: string;
  pincode: string;
  isDefault: boolean;
}

interface CheckoutCartData {
  shop: {
    id: string;
    name: string;
    slug: string;
    isOpen: boolean;
    minimumOrderPaise: number;
  } | null;
  items: {
    id: string;
    quantity: number;
    lineTotalPaise: number;
    product: { name: string; unit: string };
  }[];
  quote: {
    subtotalPaise: number;
    deliveryFeePaise: number;
    totalPaise: number;
    meetsMinimumOrder: boolean;
  };
}

export function CheckoutClient({
  cart,
  addresses,
}: {
  cart: CheckoutCartData;
  addresses: SavedAddress[];
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const scheduleDates = useMemo(() => getAvailableScheduleDates(), []);

  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];
  const [useNewAddress, setUseNewAddress] = useState(addresses.length === 0);
  const [addressId, setAddressId] = useState<string>(defaultAddr?.id || "");

  const [recipientName, setRecipientName] = useState("");
  const [phone, setPhone] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [landmark, setLandmark] = useState("");
  const [city, setCity] = useState("Surendranagar");
  const [pincode, setPincode] = useState("363001");

  const [deliveryType, setDeliveryType] = useState<"IMMEDIATE" | "SCHEDULED">(
    cart.shop?.isOpen ? "IMMEDIATE" : "SCHEDULED"
  );
  const [scheduledDate, setScheduledDate] = useState(scheduleDates[1]?.value || scheduleDates[0]?.value);
  const [scheduledSlot, setScheduledSlot] = useState<string>(SCHEDULED_SLOTS[0]);

  const [paymentMethod, setPaymentMethod] = useState<"COD" | "DEMO_UPI" | "DEMO_ONLINE">("COD");
  const [simulateOutcome, setSimulateOutcome] = useState<"SUCCESS" | "FAILURE">("SUCCESS");
  const [customerNote, setCustomerNote] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [idempotencyKey] = useState(() => `idem-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`);

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const payload = {
        ...(useNewAddress
          ? { recipientName, phone, addressLine1, landmark, city, pincode }
          : { addressId }),
        deliveryType,
        ...(deliveryType === "SCHEDULED" ? { scheduledDate, scheduledSlot } : {}),
        paymentMethod,
        simulatePaymentOutcome: paymentMethod === "COD" ? "SUCCESS" : simulateOutcome,
        customerNote,
        idempotencyKey,
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify(payload),
      });
      const json = await res.json();

      if (!res.ok) {
        setErrorMsg(json?.error?.message || "Could not place order. Please review your inputs.");
        showToast({
          title: "Checkout interrupted",
          description: json?.error?.message || "Please check your details.",
          type: "error",
        });
        return;
      }

      const order = json.data.order;
      showToast({
        title: `Order ${order.orderNumber} placed!`,
        description: "The merchant has been notified.",
        type: "success",
      });
      router.push(`/customer/orders/${order.id}?placed=1`);
      router.refresh();
    } catch {
      setErrorMsg("Network error while placing order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handlePlaceOrder} className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-8">
        {errorMsg && <ErrorBanner message={errorMsg} />}

        {/* Delivery Address */}
        <section className="rounded-xl border border-[#EAECF0] bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#101828]">
              <MapPin className="h-5 w-5 text-[#0284C7]" aria-hidden="true" />
              Delivery Address
            </h2>
            {addresses.length > 0 && (
              <button
                type="button"
                onClick={() => setUseNewAddress((v) => !v)}
                className="text-xs font-semibold text-[#0284C7] hover:underline cursor-pointer"
              >
                {useNewAddress ? "Use saved address" : "+ Enter another address"}
              </button>
            )}
          </div>

          {!useNewAddress && addresses.length > 0 ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {addresses.map((addr) => {
                const selected = addressId === addr.id;
                return (
                  <label
                    key={addr.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                      selected
                        ? "border-[#101828] bg-[#F8FAFC]"
                        : "border-[#EAECF0] bg-white hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="savedAddress"
                      value={addr.id}
                      checked={selected}
                      onChange={() => setAddressId(addr.id)}
                      className="mt-1 accent-[#101828]"
                    />
                    <div className="text-xs">
                      <p className="font-semibold text-[#101828]">
                        {addr.label} • {addr.recipientName}
                      </p>
                      <p className="mt-1 text-[#475467]">{addr.addressLine1}</p>
                      {addr.landmark && (
                        <p className="text-[#667085]">Landmark: {addr.landmark}</p>
                      )}
                      <p className="mt-0.5 text-[#667085]">
                        {addr.city}, {addr.pincode} • {addr.phone}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="co-name" className="block text-xs font-medium text-[#344054]">
                  Recipient Name *
                </label>
                <input
                  id="co-name"
                  required={useNewAddress}
                  autoComplete="name"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="co-phone" className="block text-xs font-medium text-[#344054]">
                  Mobile Number *
                </label>
                <input
                  id="co-phone"
                  type="tel"
                  required={useNewAddress}
                  autoComplete="tel"
                  placeholder="9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="co-line1" className="block text-xs font-medium text-[#344054]">
                  Street / Society / House No. *
                </label>
                <input
                  id="co-line1"
                  required={useNewAddress}
                  autoComplete="street-address"
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="co-landmark" className="block text-xs font-medium text-[#344054]">
                  Landmark
                </label>
                <input
                  id="co-landmark"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="co-city" className="block text-xs font-medium text-[#344054]">
                    City *
                  </label>
                  <input
                    id="co-city"
                    required={useNewAddress}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="co-pin" className="block text-xs font-medium text-[#344054]">
                    Pincode *
                  </label>
                  <input
                    id="co-pin"
                    required={useNewAddress}
                    inputMode="numeric"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
                  />
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Delivery Preference */}
        <section className="rounded-xl border border-[#EAECF0] bg-white p-5">
          <h2 className="text-lg font-bold text-[#101828]">Delivery Preference</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${
                deliveryType === "IMMEDIATE"
                  ? "border-[#101828] bg-[#F8FAFC]"
                  : "border-[#EAECF0]"
              }`}
            >
              <input
                type="radio"
                name="deliveryType"
                value="IMMEDIATE"
                checked={deliveryType === "IMMEDIATE"}
                onChange={() => setDeliveryType("IMMEDIATE")}
                className="mt-1 accent-[#101828]"
              />
              <div>
                <p className="flex items-center gap-1.5 text-sm font-semibold text-[#101828]">
                  <Clock className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                  Immediate Delivery
                </p>
                <p className="mt-1 text-xs text-[#667085]">
                  Dispatched right after merchant packing (~25–35 mins local demo).
                </p>
              </div>
            </label>

            <label
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${
                deliveryType === "SCHEDULED"
                  ? "border-[#101828] bg-[#F8FAFC]"
                  : "border-[#EAECF0]"
              }`}
            >
              <input
                type="radio"
                name="deliveryType"
                value="SCHEDULED"
                checked={deliveryType === "SCHEDULED"}
                onChange={() => setDeliveryType("SCHEDULED")}
                className="mt-1 accent-[#101828]"
              />
              <div>
                <p className="flex items-center gap-1.5 text-sm font-semibold text-[#101828]">
                  <CalendarClock className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                  Scheduled Delivery
                </p>
                <p className="mt-1 text-xs text-[#667085]">
                  Pick a date and 2-hour convenience window.
                </p>
              </div>
            </label>
          </div>

          {deliveryType === "SCHEDULED" && (
            <div className="mt-4 grid gap-4 rounded-xl border border-[#EAECF0] bg-[#F8FAFC] p-4 sm:grid-cols-2">
              <div>
                <label htmlFor="sched-date" className="block text-xs font-medium text-[#344054]">
                  Select Date
                </label>
                <select
                  id="sched-date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] bg-white px-3 text-sm"
                >
                  {scheduleDates.map((d) => (
                    <option key={d.value} value={d.value}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="sched-slot" className="block text-xs font-medium text-[#344054]">
                  Select Time Slot
                </label>
                <select
                  id="sched-slot"
                  value={scheduledSlot}
                  onChange={(e) => setScheduledSlot(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] bg-white px-3 text-sm"
                >
                  {SCHEDULED_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </section>

        {/* Demo Payment Method */}
        <section className="rounded-xl border border-[#EAECF0] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[#101828]">Payment Method</h2>
            <span className="rounded-full border border-[#FEDF89] bg-[#FFFAEB] px-2.5 py-0.5 text-[11px] font-semibold text-[#B54708]">
              DEMO PAYMENT SIMULATION ONLY
            </span>
          </div>
          <p className="mt-1 text-xs text-[#667085]">
            No real money, UPI PINs, or card credentials are collected or processed.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              { id: "COD" as const, label: "Cash on Delivery", icon: Wallet, sub: "Pay at doorstep" },
              { id: "DEMO_UPI" as const, label: "Demo UPI", icon: Smartphone, sub: "Simulated UPI flow" },
              { id: "DEMO_ONLINE" as const, label: "Demo Online Pay", icon: CreditCard, sub: "Simulated gateway" },
            ].map((m) => {
              const Icon = m.icon;
              return (
                <label
                  key={m.id}
                  className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3.5 ${
                    paymentMethod === m.id
                      ? "border-[#101828] bg-[#F8FAFC]"
                      : "border-[#EAECF0]"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={m.id}
                    checked={paymentMethod === m.id}
                    onChange={() => setPaymentMethod(m.id)}
                    className="mt-1 accent-[#101828]"
                  />
                  <div>
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-[#101828]">
                      <Icon className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                      {m.label}
                    </p>
                    <p className="mt-0.5 text-xs text-[#667085]">{m.sub}</p>
                  </div>
                </label>
              );
            })}
          </div>

          {paymentMethod !== "COD" && (
            <div className="mt-4 rounded-xl border border-[#B2DDFF] bg-[#EFF8FF] p-4">
              <p className="text-xs font-semibold text-[#175CD3]">
                Simulated Payment Outcome (Demo Control)
              </p>
              <div className="mt-2 flex flex-wrap gap-4 text-xs text-[#101828]">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="radio"
                    name="simOutcome"
                    checked={simulateOutcome === "SUCCESS"}
                    onChange={() => setSimulateOutcome("SUCCESS")}
                    className="accent-[#12B76A]"
                  />
                  <span>Simulate Successful Payment (PAID)</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="radio"
                    name="simOutcome"
                    checked={simulateOutcome === "FAILURE"}
                    onChange={() => setSimulateOutcome("FAILURE")}
                    className="accent-[#F04438]"
                  />
                  <span className="inline-flex items-center gap-1 text-[#B42318]">
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    Simulate Payment Failure (Preserves Cart)
                  </span>
                </label>
              </div>
            </div>
          )}

          <div className="mt-4">
            <label htmlFor="order-note" className="block text-xs font-medium text-[#344054]">
              Instructions for Shopkeeper (Optional)
            </label>
            <input
              id="order-note"
              type="text"
              maxLength={200}
              value={customerNote}
              onChange={(e) => setCustomerNote(e.target.value)}
              placeholder="e.g., Call on arrival, pack fragile items separately"
              className="mt-1 h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm"
            />
          </div>
        </section>
      </div>

      {/* Order Summary */}
      <aside className="lg:col-span-4">
        <div className="sticky top-24 rounded-xl border border-[#EAECF0] bg-white p-5">
          <h2 className="text-lg font-bold text-[#101828]">Order Summary</h2>
          <p className="mt-0.5 text-xs text-[#667085]">
            From {cart.shop?.name}
          </p>

          <ul className="mt-4 max-h-56 space-y-2 overflow-y-auto border-b border-[#EAECF0] pb-4 text-xs">
            {cart.items.map((item) => (
              <li key={item.id} className="flex justify-between gap-2 text-[#344054]">
                <span>
                  {item.quantity} × {item.product.name} ({item.product.unit})
                </span>
                <span className="font-semibold text-[#101828]">
                  {formatINR(item.lineTotalPaise)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between text-[#475467]">
              <span>Subtotal</span>
              <span>{formatINR(cart.quote.subtotalPaise)}</span>
            </div>
            <div className="flex justify-between text-[#475467]">
              <span>Delivery Fee</span>
              <span>
                {cart.quote.deliveryFeePaise === 0
                  ? "FREE"
                  : formatINR(cart.quote.deliveryFeePaise)}
              </span>
            </div>
            <div className="flex justify-between border-t border-[#EAECF0] pt-3 text-base font-bold text-[#101828]">
              <span>Total Payable</span>
              <span>{formatINR(cart.quote.totalPaise)}</span>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={submitting}
            className="mt-5 w-full"
          >
            Place Order • {formatINR(cart.quote.totalPaise)}
          </Button>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[#667085]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#12B76A]" aria-hidden="true" />
            Server-verified totals &amp; live inventory reservation
          </p>

          <Link
            href="/customer/cart"
            className="mt-3 block text-center text-xs font-medium text-[#667085] hover:text-[#101828]"
          >
            Back to Cart
          </Link>
        </div>
      </aside>
    </form>
  );
}
