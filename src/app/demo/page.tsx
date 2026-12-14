"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingBag,
  Store,
  Truck,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import { BrandMark } from "@/components/shared/BrandMark";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";

const DEMO_CARDS = [
  {
    role: "CUSTOMER",
    title: "Customer",
    person: "Aarav Shah",
    email: "customer@demo.local",
    passwordPlain: "Customer@123",
    description: "Discover and order from a local shop.",
    highlights: ["Browse Neighbourhood Demo Store", "Add products & checkout (COD / Demo UPI)", "Track 8-stage delivery timeline"],
    icon: ShoppingBag,
    badgeClass: "bg-[#EFF8FF] text-[#0284C7] border-[#B2DDFF]",
  },
  {
    role: "MERCHANT",
    title: "Merchant",
    person: "Kiran Patel",
    email: "merchant@demo.local",
    passwordPlain: "Merchant@123",
    description: "Manage products and customer orders.",
    highlights: ["Accept, prepare & mark orders ready", "Update live stock & add products", "Configure public storefront settings"],
    icon: Store,
    badgeClass: "bg-[#101828] text-white border-[#101828]",
  },
  {
    role: "DELIVERY_PARTNER",
    title: "Delivery Partner",
    person: "Rakesh Parmar",
    email: "delivery@demo.local",
    passwordPlain: "Delivery@123",
    description: "Accept and complete local deliveries.",
    highlights: ["Claim ready-for-pickup jobs atomically", "Confirm pickup & out-for-delivery", "Complete drop-off with 4-digit code"],
    icon: Truck,
    badgeClass: "bg-[#ECFDF3] text-[#067647] border-[#ABEFC6]",
  },
  {
    role: "ADMIN",
    title: "Admin",
    person: "Meera Desai",
    email: "admin@demo.local",
    passwordPlain: "Admin@123",
    description: "Monitor the connected platform.",
    highlights: ["View live platform KPIs & audit log", "Manage shops, users & all orders", "Reset demo data cleanly anytime"],
    icon: ShieldCheck,
    badgeClass: "bg-[#FFFAEB] text-[#B54708] border-[#FEDF89]",
  },
];

const WALKTHROUGH_STEPS = [
  "Login as Customer (Aarav Shah).",
  "Browse Neighbourhood Demo Store, add items, and place an order.",
  "Switch to Merchant (Kiran Patel) via Demo Access.",
  "Accept the new order, mark Preparing, then mark Ready for Pickup.",
  "Switch to Delivery Partner (Rakesh Parmar).",
  "Accept the available pickup, confirm Pickup, start delivery, and complete with the customer's 4-digit code.",
  "Return to Customer account and refresh Order Tracking.",
  "Confirm the order shows Delivered status.",
  "Open Admin Dashboard (Meera Desai).",
  "Inspect the complete order timeline, payment verification, and audit trail.",
];

export default function DemoAccessPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [loadingRole, setLoadingRole] = useState<string | null>(null);

  async function loginAsDemo(card: (typeof DEMO_CARDS)[number]) {
    setLoadingRole(card.role);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: card.email,
          password: card.passwordPlain,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast({
          title: "Demo login failed",
          description: json?.error?.message || "Please verify database seed.",
          type: "error",
        });
        return;
      }

      showToast({
        title: `Signed in as ${card.title}`,
        description: `${card.person} (${card.email})`,
        type: "success",
      });
      router.push(json.data.redirectTo);
      router.refresh();
    } finally {
      setLoadingRole(null);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#101828]">
      <header className="border-b border-[#EAECF0] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/">
            <BrandMark showTagline />
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/shop/neighbourhood-demo-store"
              className="hidden items-center gap-1.5 rounded-lg border border-[#EAECF0] bg-white px-3 py-2 text-xs font-medium text-[#344054] hover:bg-[#F8FAFC] sm:inline-flex"
            >
              Public Storefront
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-[#D0D5DD] px-3.5 py-2 text-xs font-semibold text-[#101828] hover:bg-[#F8FAFC]"
            >
              Manual Login
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="max-w-3xl">
          <span className="inline-flex items-center rounded-full border border-[#FEDF89] bg-[#FFFAEB] px-3 py-1 text-xs font-semibold text-[#B54708]">
            PRODUCT PRESENTATION MODE • LOCAL DEMO CREDENTIALS
          </span>
          <h1 className="mt-3 text-3xl font-bold text-[#101828]">
            Experience all four connected portals
          </h1>
          <p className="mt-2 text-sm text-[#475467] sm:text-base">
            Every button below authenticates a real PostgreSQL user session using bcrypt-verified credentials and role-based permissions.
          </p>
        </div>

        {/* 4 Participant Cards */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {DEMO_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.role}
                className="flex flex-col rounded-xl border border-[#EAECF0] bg-white p-5 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${card.badgeClass}`}
                  >
                    {card.title}
                  </span>
                  <Icon className="h-5 w-5 text-[#667085]" aria-hidden="true" />
                </div>

                <h2 className="mt-4 text-lg font-bold text-[#101828]">{card.person}</h2>
                <p className="mt-1 text-sm text-[#475467]">{card.description}</p>

                <ul className="mt-4 flex-1 space-y-2 border-t border-[#EAECF0] pt-4 text-xs text-[#475467]">
                  {card.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#12B76A]" aria-hidden="true" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 rounded-lg bg-[#F8FAFC] p-2.5 text-[11px] text-[#667085]">
                  <div>Email: <code className="font-semibold text-[#101828]">{card.email}</code></div>
                  <div>Pass: <code className="font-semibold text-[#101828]">{card.passwordPlain}</code></div>
                </div>

                <Button
                  variant="primary"
                  size="md"
                  loading={loadingRole === card.role}
                  onClick={() => loginAsDemo(card)}
                  className="mt-4 w-full"
                >
                  Login as {card.title}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            );
          })}
        </div>

        {/* Recommended 5-7 min Demo Walkthrough */}
        <section
          id="walkthrough"
          className="mt-10 rounded-xl border border-[#EAECF0] bg-white p-6 sm:p-8"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-[#EAECF0] pb-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-[#101828]">
                Recommended Live Demo Walkthrough (5–7 minutes)
              </h2>
              <p className="mt-1 text-sm text-[#667085]">
                Follow this sequence when presenting Gen-Vyapar to a shopkeeper, partner, or investor.
              </p>
            </div>
            <Link
              href="/customer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0284C7] hover:underline"
            >
              Preview Customer Storefront
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <ol className="mt-6 grid gap-3 sm:grid-cols-2">
            {WALKTHROUGH_STEPS.map((step, index) => (
              <li
                key={step}
                className="flex items-start gap-3 rounded-lg border border-[#EAECF0] bg-[#F8FAFC] p-3.5 text-sm text-[#344054]"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#101828] text-xs font-bold text-white">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>
      </main>
    </div>
  );
}
