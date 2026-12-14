"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { useToast } from "@/components/ui/ToastProvider";

export function AdminResetButton() {
  const router = useRouter();
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleReset() {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/demo/reset", { method: "POST" });
      const json = await res.json();
      if (!res.ok) {
        showToast({
          title: "Reset failed",
          description: json?.error?.message || "Could not reset demo data.",
          type: "error",
        });
        return;
      }

      setOpen(false);
      showToast({
        title: "Demo data restored",
        description: "All demo accounts, 28 products, and sample orders have been reset.",
        type: "success",
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        Reset Demo Data
      </Button>

      <ModalDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Reset Demo Data?"
        description="Restores the seeded Surendranagar demo store, 28 products, and initial sample orders without erasing platform settings."
      >
        <p className="text-sm text-[#475467]">
          Any orders created during your live presentation will be cleared and replaced with the clean starting dataset. Your Admin session remains signed in.
        </p>
        <div className="mt-5 flex justify-end gap-2.5">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" loading={busy} onClick={handleReset}>
            Confirm Demo Reset
          </Button>
        </div>
      </ModalDialog>
    </>
  );
}
