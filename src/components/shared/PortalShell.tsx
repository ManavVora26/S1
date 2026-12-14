"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  Package,
  Boxes,
  Store,
  BarChart3,
  Settings,
  Truck,
  History,
  User,
  Users,
  ShoppingBag,
  LogOut,
  Menu,
  X,
  Bell,
  PlayCircle,
  ExternalLink,
} from "lucide-react";
import { BrandMark } from "./BrandMark";
import { Button } from "@/components/ui/Button";

export type PortalIconName =
  | "dashboard"
  | "orders"
  | "products"
  | "inventory"
  | "store"
  | "analytics"
  | "settings"
  | "truck"
  | "history"
  | "profile"
  | "users"
  | "shops";

const ICON_MAP: Record<PortalIconName, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  orders: ClipboardList,
  products: Package,
  inventory: Boxes,
  store: Store,
  analytics: BarChart3,
  settings: Settings,
  truck: Truck,
  history: History,
  profile: User,
  users: Users,
  shops: ShoppingBag,
};

export interface PortalNavItem {
  href: string;
  label: string;
  icon: PortalIconName;
  exact?: boolean;
}

interface PortalShellProps {
  portalTitle: string;
  portalSubtitle: string;
  userName: string;
  userRoleLabel: string;
  statusBadge?: React.ReactNode;
  navItems: PortalNavItem[];
  extraLinks?: { href: string; label: string }[];
  unreadNotifications?: number;
  children: React.ReactNode;
}

export function PortalShell({
  portalTitle,
  portalSubtitle,
  userName,
  userRoleLabel,
  statusBadge,
  navItems,
  extraLinks,
  unreadNotifications = 0,
  children,
}: PortalShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  function isActive(item: PortalNavItem) {
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }

  const navList = (
    <nav aria-label={`${portalTitle} navigation`} className="flex-1 space-y-1 px-3 py-4">
      {navItems.map((item) => {
        const Icon = ICON_MAP[item.icon];
        const active = isActive(item);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              active
                ? "bg-[#101828] text-white"
                : "text-[#475467] hover:bg-[#F8FAFC] hover:text-[#101828]"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#101828]">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-[#EAECF0] bg-white lg:flex">
        <div className="flex h-16 items-center justify-between border-b border-[#EAECF0] px-5">
          <Link href="/" className="focus:outline-none">
            <BrandMark showTagline />
          </Link>
        </div>

        <div className="border-b border-[#EAECF0] px-5 py-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#667085]">
            {portalTitle}
          </p>
          <p className="mt-0.5 truncate text-sm font-medium text-[#101828]">
            {portalSubtitle}
          </p>
        </div>

        {navList}

        <div className="space-y-2 border-t border-[#EAECF0] p-4">
          {extraLinks?.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex items-center justify-between rounded-lg border border-[#EAECF0] bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#344054] hover:bg-[#EAECF0]"
            >
              <span>{link.label}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ))}
          <Link
            href="/demo"
            className="flex items-center gap-2 rounded-lg border border-[#EAECF0] bg-white px-3 py-2 text-xs font-medium text-[#344054] hover:bg-[#F8FAFC]"
          >
            <PlayCircle className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
            Switch Demo Role
          </Link>
          <Button
            variant="ghost"
            size="sm"
            loading={loggingOut}
            onClick={handleLogout}
            className="w-full justify-start text-[#B42318] hover:bg-[#FEF3F2] hover:text-[#B42318]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#101828]/50"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-[#EAECF0] px-4">
              <BrandMark />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-2 text-[#667085] hover:bg-[#F8FAFC]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {navList}
            <div className="space-y-2 border-t border-[#EAECF0] p-4">
              <Link
                href="/demo"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg border border-[#EAECF0] px-3 py-2 text-xs font-medium text-[#344054]"
              >
                <PlayCircle className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                Switch Demo Role
              </Link>
              <Button
                variant="outline"
                size="sm"
                loading={loggingOut}
                onClick={handleLogout}
                className="w-full justify-start text-[#B42318]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#EAECF0] bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg border border-[#EAECF0] p-2 text-[#344054] hover:bg-[#F8FAFC] lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-2.5">
              <span className="text-sm font-semibold text-[#101828] sm:text-base">
                {portalSubtitle}
              </span>
              {statusBadge}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-1.5 rounded-full border border-[#EAECF0] bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-[#475467] sm:inline-flex">
              <Bell className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
              <span>{unreadNotifications} alerts</span>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold text-[#101828]">{userName}</p>
              <p className="text-[11px] text-[#667085]">{userRoleLabel}</p>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
