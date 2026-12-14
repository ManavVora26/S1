import React from "react";
import { PortalShell, type PortalNavItem } from "@/components/shared/PortalShell";
import { StatusBadge } from "@/components/ui/StatusBadge";

const ADMIN_NAV: PortalNavItem[] = [
  { href: "/admin", label: "Overview", icon: "dashboard", exact: true },
  { href: "/admin/merchants", label: "Shops & Merchants", icon: "shops" },
  { href: "/admin/customers", label: "Customers", icon: "users" },
  { href: "/admin/deliveries", label: "Delivery Partners", icon: "truck" },
  { href: "/admin/orders", label: "All Orders", icon: "orders" },
  { href: "/admin/products", label: "Products", icon: "products" },
  { href: "/admin/settings", label: "Settings & Reset", icon: "settings" },
];

export function AdminPortalShell({
  userName,
  unreadNotifications,
  children,
}: {
  userName: string;
  unreadNotifications: number;
  children: React.ReactNode;
}) {
  return (
    <PortalShell
      portalTitle="Platform Admin"
      portalSubtitle="Central Governance"
      userName={userName}
      userRoleLabel="Platform Administrator"
      statusBadge={<StatusBadge status="APPROVED" customLabel="Pilot Live" />}
      navItems={ADMIN_NAV}
      extraLinks={[{ href: "/demo", label: "Demo Presentation Mode" }]}
      unreadNotifications={unreadNotifications}
    >
      {children}
    </PortalShell>
  );
}
