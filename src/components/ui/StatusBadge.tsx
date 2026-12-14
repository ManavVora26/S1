import React from "react";

const STATUS_STYLES: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  PENDING: {
    bg: "bg-[#FFFAEB] border-[#FEDF89]",
    text: "text-[#B54708]",
    dot: "bg-[#F79009]",
    label: "Order Placed",
  },
  ACCEPTED: {
    bg: "bg-[#EFF8FF] border-[#B2DDFF]",
    text: "text-[#175CD3]",
    dot: "bg-[#38BDF8]",
    label: "Accepted",
  },
  PREPARING: {
    bg: "bg-[#EFF8FF] border-[#B2DDFF]",
    text: "text-[#026AA2]",
    dot: "bg-[#0284C7]",
    label: "Preparing",
  },
  READY_FOR_PICKUP: {
    bg: "bg-[#F0F9FF] border-[#7DD3FC]",
    text: "text-[#0369A1]",
    dot: "bg-[#0284C7]",
    label: "Ready for Pickup",
  },
  DELIVERY_ASSIGNED: {
    bg: "bg-[#F4F3FF] border-[#D9D6FE]",
    text: "text-[#5925DC]",
    dot: "bg-[#7A5AF8]",
    label: "Partner Assigned",
  },
  PICKED_UP: {
    bg: "bg-[#F4F3FF] border-[#D9D6FE]",
    text: "text-[#5925DC]",
    dot: "bg-[#7A5AF8]",
    label: "Picked Up",
  },
  OUT_FOR_DELIVERY: {
    bg: "bg-[#ECFEFF] border-[#A5F3FC]",
    text: "text-[#0E7490]",
    dot: "bg-[#06B6D4]",
    label: "Out for Delivery",
  },
  DELIVERED: {
    bg: "bg-[#ECFDF3] border-[#ABEFC6]",
    text: "text-[#067647]",
    dot: "bg-[#12B76A]",
    label: "Delivered",
  },
  REJECTED: {
    bg: "bg-[#FEF3F2] border-[#FECDCA]",
    text: "text-[#B42318]",
    dot: "bg-[#F04438]",
    label: "Rejected",
  },
  CANCELLED: {
    bg: "bg-[#FEF3F2] border-[#FECDCA]",
    text: "text-[#B42318]",
    dot: "bg-[#F04438]",
    label: "Cancelled",
  },
  PAID: {
    bg: "bg-[#ECFDF3] border-[#ABEFC6]",
    text: "text-[#067647]",
    dot: "bg-[#12B76A]",
    label: "Paid",
  },
  CASH_ON_DELIVERY: {
    bg: "bg-[#FFFAEB] border-[#FEDF89]",
    text: "text-[#B54708]",
    dot: "bg-[#F79009]",
    label: "Cash on Delivery",
  },
  FAILED: {
    bg: "bg-[#FEF3F2] border-[#FECDCA]",
    text: "text-[#B42318]",
    dot: "bg-[#F04438]",
    label: "Failed",
  },
  REFUNDED: {
    bg: "bg-[#F8FAFC] border-[#EAECF0]",
    text: "text-[#344054]",
    dot: "bg-[#667085]",
    label: "Refunded",
  },
  APPROVED: {
    bg: "bg-[#ECFDF3] border-[#ABEFC6]",
    text: "text-[#067647]",
    dot: "bg-[#12B76A]",
    label: "Approved",
  },
  SUSPENDED: {
    bg: "bg-[#FEF3F2] border-[#FECDCA]",
    text: "text-[#B42318]",
    dot: "bg-[#F04438]",
    label: "Suspended",
  },
};

export function StatusBadge({
  status,
  customLabel,
}: {
  status: string;
  customLabel?: string;
}) {
  const style = STATUS_STYLES[status] ?? {
    bg: "bg-[#F8FAFC] border-[#EAECF0]",
    text: "text-[#344054]",
    dot: "bg-[#667085]",
    label: status.replace(/_/g, " "),
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${style.bg} ${style.text}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      {customLabel ?? style.label}
    </span>
  );
}
