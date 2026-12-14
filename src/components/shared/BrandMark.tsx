import React from "react";
import { brandConfig } from "@/config/brand";

export function BrandMark({
  dark = false,
  showTagline = false,
}: {
  dark?: boolean;
  showTagline?: boolean;
}) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
          dark
            ? "border-[#344054] bg-[#1D2939] text-[#38BDF8]"
            : "border-[#101828] bg-[#101828] text-[#38BDF8]"
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.1">
          <path d="M4 9.5L12 4l8 5.5v9.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V9.5z" />
          <path d="M9 20v-6h6v6" stroke="#FFFFFF" />
          <circle cx="12" cy="9.5" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      </span>
      <div className="flex flex-col leading-tight">
        <span
          className={`font-semibold tracking-tight text-base ${
            dark ? "text-white" : "text-[#101828]"
          }`}
        >
          {brandConfig.name}
        </span>
        {showTagline && (
          <span className={`text-[11px] ${dark ? "text-[#98A2B3]" : "text-[#667085]"}`}>
            {brandConfig.pilotLocationLabel}
          </span>
        )}
      </div>
    </div>
  );
}
