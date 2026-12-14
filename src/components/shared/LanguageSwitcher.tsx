"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Globe } from "lucide-react";
import { LOCALE_OPTIONS, type SupportedLocale } from "@/lib/i18n/translations";

export function LanguageSwitcher({
  currentLocale = "EN",
  compact = false,
}: {
  currentLocale?: SupportedLocale;
  compact?: boolean;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<SupportedLocale>(currentLocale);
  const [saving, setSaving] = useState(false);

  async function handleChange(next: SupportedLocale) {
    if (next === selected || saving) return;
    setSelected(next);
    setSaving(true);
    try {
      await fetch("/api/preferences/language", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language: next }),
      });
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="inline-flex items-center gap-1 rounded-lg border border-[#EAECF0] bg-white p-1"
      role="group"
      aria-label="Language selector"
    >
      {!compact && (
        <Globe className="ml-1.5 h-3.5 w-3.5 text-[#667085]" aria-hidden="true" />
      )}
      {LOCALE_OPTIONS.map((opt) => {
        const active = selected === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            disabled={saving}
            onClick={() => handleChange(opt.code)}
            aria-pressed={active}
            className={`rounded-md px-2 py-1 text-xs font-medium transition-colors cursor-pointer ${
              active
                ? "bg-[#101828] text-white"
                : "text-[#667085] hover:bg-[#F8FAFC] hover:text-[#101828]"
            }`}
          >
            {opt.nativeLabel}
          </button>
        );
      })}
    </div>
  );
}
