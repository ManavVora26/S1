import { redirect } from "next/navigation";
import { isDemoMode } from "@/lib/config/demo";

export const dynamic = "force-dynamic";

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  if (!isDemoMode()) redirect("/login");
  return children;
}
