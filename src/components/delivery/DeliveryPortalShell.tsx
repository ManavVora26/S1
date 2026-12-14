import React from "react";
import { PortalShell, type PortalNavItem } from "@/components/shared/PortalShell";
import { StatusBadge } from "@/components/ui/StatusBadge";

const DELIVERY_NAV: PortalNavItem[] = [
  { href: "/delivery", label: "Overview", icon: "dashboard", exact: true },
  { href: "/delivery/orders", label: "Available Requests", icon: "truck" },
  { href: "/delivery/history", label: "Delivery History", icon: "history" },
  { href: "/delivery/profile", label: "Partner Profile", icon: "profile" },
];

export function DeliveryPortalShell({
  userName,
  vehicleType,
  isOnline,
  unreadNotifications,
  children,
}: {
  userName: string;
  vehicleType: string;
  isOnline: boolean;
  unreadNotifications: number;
  children: React.ReactNode;
}) {
  return (
    <PortalShell
      portalTitle="Delivery Partner"
      portalSubtitle={vehicleType}
      userName={userName}
      userRoleLabel="Delivery Partner"
      statusBadge={
        <StatusBadge
          status={isOnline ? "APPROVED" : "SUSPENDED"}
          customLabel={isOnline ? "Online" : "Offline"}
        />
      }
      navItems={DELIVERY_NAV}
      unreadNotifications={unreadNotifications}
    >
      {children}
    </PortalShell>
  );
}
