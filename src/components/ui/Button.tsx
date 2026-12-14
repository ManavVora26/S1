"use client";

import React from "react";
import { Loader2 } from "lucide-react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "danger" | "accent" | "ghost";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-[#101828] text-white hover:bg-[#1D2939] border border-[#101828] disabled:bg-[#98A2B3] disabled:border-[#98A2B3]",
  secondary:
    "bg-[#F8FAFC] text-[#101828] hover:bg-[#EAECF0] border border-[#EAECF0]",
  outline:
    "bg-white text-[#101828] hover:bg-[#F8FAFC] border border-[#D0D5DD]",
  danger:
    "bg-[#F04438] text-white hover:bg-[#D92D20] border border-[#F04438]",
  accent:
    "bg-[#0284C7] text-white hover:bg-[#0369A1] border border-[#0284C7]",
  ghost:
    "bg-transparent text-[#475467] hover:bg-[#F8FAFC] hover:text-[#101828] border border-transparent",
};

const SIZE_CLASSES: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "h-8 px-3 text-xs rounded-md gap-1.5",
  md: "h-10 px-4 text-sm rounded-lg gap-2",
  lg: "h-11 px-5 text-sm rounded-lg gap-2",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  className = "",
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-medium transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
