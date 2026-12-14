import React from "react";
import { PortalShell, type PortalNavItem } from "@/components/shared/PortalShell";
import { StatusBadge } from "@/components/ui/StatusBadge";

const MERCHANT_NAV: PortalNavItem[] = [
  { href: "/merchant", label: "Overview", icon: "dashboard", exact: true },
  { href: "/merchant/orders", label: "Orders", icon: "orders" },
  { href: "/merchant/products", label: "Products", icon: "products" },
  { href: "/merchant/inventory", label: "Inventory", icon: "inventory" },
  { href: "/merchant/store", label: "Storefront", icon: "store" },
  { href: "/merchant/analytics", label: "Analytics", icon: "analytics" },
  { href: "/merchant/settings", label: "Settings", icon: "settings" },
];

export function MerchantPortalShell({
  userName,
  shopName,
  shopSlug,
  isOpen,
  unreadNotifications,
  children,
}: {
  userName: string;
  shopName: string;
  shopSlug: string;
  isOpen: boolean;
  unreadNotifications: number;
  children: React.ReactNode;
}) {
  return (
    <PortalShell
      portalTitle="Merchant Portal"
      portalSubtitle={shopName}
      userName={userName}
      userRoleLabel="Merchant Owner"
      statusBadge={
        <StatusBadge
          status={isOpen ? "APPROVED" : "SUSPENDED"}
          customLabel={isOpen ? "Store Open" : "Store Closed"}
        />
      }
      navItems={MERCHANT_NAV}
      extraLinks={[
        { href: `/shop/${shopSlug}`, label: "Preview Public Storefront" },
      ]}
      unreadNotifications={unreadNotifications}
    >
      {children}
    </PortalShell>
  );
}
