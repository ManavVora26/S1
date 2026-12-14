"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  MapPin,
  Search,
  ShoppingCart,
  User,
  Store,
  ClipboardList,
  Home,
  LogOut,
  PlayCircle,
} from "lucide-react";
import { BrandMark } from "./BrandMark";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { brandConfig } from "@/config/brand";
import type { SupportedLocale } from "@/lib/i18n/translations";

interface CustomerShellProps {
  user: { id: string; name: string; role: string } | null;
  cartCount: number;
  locale: SupportedLocale;
  searchQuery?: string;
  children: React.ReactNode;
}

export function CustomerShell({
  user,
  cartCount,
  locale,
  searchQuery = "",
  children,
}: CustomerShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState(searchQuery);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/customer?q=${encodeURIComponent(q)}` : "/customer");
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const navLinks = [
    { href: "/customer", label: "Home", icon: Home, exact: true },
    { href: "/customer/shops", label: "Shops", icon: Store },
    { href: "/customer/orders", label: "Orders", icon: ClipboardList },
    { href: "/customer/cart", label: "Cart", icon: ShoppingCart },
    { href: "/customer/profile", label: "Profile", icon: User },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 text-[#101828] md:pb-0">
      <header className="sticky top-0 z-30 border-b border-[#EAECF0] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-4">
            <Link href="/customer" aria-label="Gen-Vyapar Customer Home">
              <BrandMark />
            </Link>
            <div className="hidden items-center gap-1.5 rounded-full border border-[#EAECF0] bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-[#344054] sm:inline-flex">
              <MapPin className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
              <span>{brandConfig.pilotLocationLabel}</span>
            </div>
          </div>

          <search className="order-3 w-full md:order-2 md:max-w-md md:flex-1">
            <form onSubmit={handleSearch} className="relative">
              <label htmlFor="customer-global-search" className="sr-only">
                Search shops and products
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]"
                aria-hidden="true"
              />
              <input
                id="customer-global-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search groceries, snacks, stationery or shops..."
                className="h-10 w-full rounded-lg border border-[#D0D5DD] bg-[#F8FAFC] pl-9 pr-20 text-sm text-[#101828] placeholder:text-[#667085] focus:border-[#38BDF8] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md bg-[#101828] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#1D2939]"
              >
                Search
              </button>
            </form>
          </search>

          <div className="order-2 flex items-center gap-2 md:order-3">
            <div className="hidden sm:block">
              <LanguageSwitcher currentLocale={locale} compact />
            </div>

            <Link
              href="/demo"
              className="hidden items-center gap-1.5 rounded-lg border border-[#EAECF0] px-2.5 py-2 text-xs font-medium text-[#344054] hover:bg-[#F8FAFC] lg:inline-flex"
            >
              <PlayCircle className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
              Demo Mode
            </Link>

            <Link
              href="/customer/orders"
              className="hidden items-center gap-1.5 rounded-lg border border-[#EAECF0] px-3 py-2 text-xs font-medium text-[#344054] hover:bg-[#F8FAFC] md:inline-flex"
            >
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
              Orders
            </Link>

            <Link
              href="/customer/cart"
              aria-label={`Shopping cart with ${cartCount} items`}
              className="relative inline-flex items-center gap-1.5 rounded-lg bg-[#101828] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1D2939]"
            >
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              <span>Cart</span>
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-[#38BDF8] px-1.5 py-0.5 text-[11px] font-bold text-[#101828]">
                {cartCount}
              </span>
            </Link>

            {user ? (
              <div className="flex items-center gap-1">
                <Link
                  href="/customer/profile"
                  aria-label="Customer profile"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAECF0] bg-white text-[#344054] hover:bg-[#F8FAFC]"
                >
                  <User className="h-4 w-4" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Log out"
                  title="Log out"
                  className="hidden h-9 w-9 items-center justify-center rounded-lg border border-[#EAECF0] bg-white text-[#667085] hover:bg-[#FEF3F2] hover:text-[#B42318] sm:inline-flex"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="rounded-lg border border-[#D0D5DD] px-3 py-2 text-xs font-semibold text-[#101828] hover:bg-[#F8FAFC]"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">{children}</main>

      <footer className="mt-12 border-t border-[#EAECF0] bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 text-xs text-[#667085] sm:flex-row sm:items-center sm:px-6">
          <div>
            <p className="font-semibold text-[#101828]">{brandConfig.name}</p>
            <p className="mt-0.5">{brandConfig.tagline} • Pilot Demo: {brandConfig.pilotLocationLabel}</p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link href="/shop/neighbourhood-demo-store" className="hover:text-[#101828]">
              Storefront Demo
            </Link>
            <Link href="/demo" className="hover:text-[#101828]">
              Switch Demo Role
            </Link>
            <Link href="/" className="hover:text-[#101828]">
              About Network
            </Link>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile customer navigation"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-[#EAECF0] bg-white md:hidden"
      >
        {navLinks.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center py-2 text-[11px] font-medium ${
                active ? "text-[#101828]" : "text-[#667085]"
              }`}
            >
              <Icon className="mb-0.5 h-4 w-4" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
