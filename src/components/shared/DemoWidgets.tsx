"use client";

import React, { useState } from "react";
import { MessageSquare, Sparkles, CheckCircle2, ExternalLink } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export function WhatsAppDemoPreview({ shopSlug = "neighbourhood-demo-store" }: { shopSlug?: string }) {
  const [simulatedReply, setSimulatedReply] = useState(false);

  return (
    <div className="rounded-xl border border-[#EAECF0] bg-white p-5">
      <div className="flex items-center justify-between gap-2 border-b border-[#EAECF0] pb-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#ECFDF3] text-[#12B76A]">
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-[#101828]">
              WhatsApp Commerce Preview
            </h3>
            <p className="text-xs text-[#667085]">
              Interactive UI mockup • Messages are simulated locally
            </p>
          </div>
        </div>
        <span className="rounded-full border border-[#FEDF89] bg-[#FFFAEB] px-2.5 py-0.5 text-[11px] font-semibold text-[#B54708]">
          DEMO SIMULATION
        </span>
      </div>

      <div className="mt-4 space-y-3 rounded-xl border border-[#EAECF0] bg-[#F8FAFC] p-4">
        <div className="ml-auto max-w-[85%] rounded-lg rounded-tr-none bg-[#101828] px-3.5 py-2.5 text-xs text-white">
          Namaste! Do you have Amul Taaza 500ml and Aashirvaad Atta 5kg in stock today?
          <span className="mt-1 block text-[10px] text-[#98A2B3]">Customer • 10:14 AM</span>
        </div>

        <div className="mr-auto max-w-[88%] rounded-lg rounded-tl-none border border-[#EAECF0] bg-white px-3.5 py-2.5 text-xs text-[#101828]">
          <p className="font-semibold text-[#067647]">Neighbourhood Demo Store</p>
          <p className="mt-1 text-[#344054]">
            Yes! Both items are available in our store right now:
          </p>
          <ul className="mt-1.5 space-y-1 text-[#344054]">
            <li>• Amul Taaza Toned Milk (500 ml) — ₹28</li>
            <li>• Aashirvaad Chakki Atta (5 kg) — ₹245</li>
          </ul>
          <Link
            href={`/shop/${shopSlug}`}
            className="mt-2 inline-flex items-center gap-1 font-semibold text-[#0284C7] hover:underline"
          >
            Open store order link <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </Link>
          <span className="mt-1 block text-[10px] text-[#667085]">Verified Demo Store • 10:14 AM</span>
        </div>

        {simulatedReply && (
          <div className="ml-auto max-w-[85%] rounded-lg rounded-tr-none bg-[#101828] px-3.5 py-2.5 text-xs text-white">
            Great, I will place the order through the storefront link now!
            <span className="mt-1 block text-[10px] text-[#98A2B3]">Simulated Customer Reply</span>
          </div>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <p className="text-xs text-[#667085]">
          In production, official WhatsApp notifications trigger after explicit checkout.
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setSimulatedReply((v) => !v)}
        >
          {simulatedReply ? "Reset Preview" : "Simulate Reply"}
        </Button>
      </div>
    </div>
  );
}

type AssistantAction = "description" | "category" | "order_help" | "daily_summary";

export function AiMerchantAssistantDemo({
  todaysOrdersCount = 1,
  pendingOrdersCount = 1,
  lowStockCount = 2,
}: {
  todaysOrdersCount?: number;
  pendingOrdersCount?: number;
  lowStockCount?: number;
}) {
  const [selected, setSelected] = useState<AssistantAction>("daily_summary");

  const responses: Record<AssistantAction, { title: string; body: string }> = {
    description: {
      title: "Suggested Product Description (Draft)",
      body: "Fresh 500 ml toned milk sourced daily for home tea, coffee, and cooking. Packed hygienically and delivered chilled from Neighbourhood Demo Store.",
    },
    category: {
      title: "Recommended Category Match",
      body: "Matched Category: Grocery (Dairy & Daily Staples). Suggested unit: 500 ml. Please review and confirm price and stock before saving.",
    },
    order_help: {
      title: "How to Process a New Order",
      body: "1. Open Orders and review items + delivery preference (Immediate or Scheduled). 2. Click Accept Order. 3. Move to Preparing while packing. 4. Click Ready for Pickup to notify nearby delivery partners.",
    },
    daily_summary: {
      title: "Today's Operational Summary (Live DB Read)",
      body: `You have ${todaysOrdersCount} order(s) created today, ${pendingOrdersCount} order(s) requiring merchant action, and ${lowStockCount} product(s) running low on stock.`,
    },
  };

  return (
    <div className="rounded-xl border border-[#EAECF0] bg-white p-5">
      <div className="flex items-center justify-between gap-2 border-b border-[#EAECF0] pb-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFF8FF] text-[#0284C7]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-[#101828]">
              AI Merchant Assistant
            </h3>
            <p className="text-xs text-[#667085]">
              Demo productivity helper • Never changes prices, stock, or payments automatically
            </p>
          </div>
        </div>
        <span className="rounded-full border border-[#B2DDFF] bg-[#EFF8FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#175CD3]">
          DEMO AI
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {(
          [
            { id: "daily_summary", label: "Summarise daily orders" },
            { id: "description", label: "Write product description" },
            { id: "category", label: "Suggest product category" },
            { id: "order_help", label: "Explain order workflow" },
          ] as { id: AssistantAction; label: string }[]
        ).map((btn) => (
          <button
            key={btn.id}
            type="button"
            onClick={() => setSelected(btn.id)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              selected === btn.id
                ? "border-[#101828] bg-[#101828] text-white"
                : "border-[#EAECF0] bg-[#F8FAFC] text-[#344054] hover:bg-[#EAECF0]"
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-lg border border-[#EAECF0] bg-[#F8FAFC] p-4">
        <p className="text-xs font-semibold text-[#101828]">{responses[selected].title}</p>
        <p className="mt-1.5 text-sm text-[#344054]">{responses[selected].body}</p>
        <div className="mt-3 flex items-center gap-1.5 text-[11px] text-[#667085]">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#12B76A]" aria-hidden="true" />
          <span>Human confirmation required for every catalogue or order action.</span>
        </div>
      </div>
    </div>
  );
}
