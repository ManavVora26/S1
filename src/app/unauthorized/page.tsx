import React from "react";
import Link from "next/link";
import { ShieldAlert, ArrowLeft, PlayCircle } from "lucide-react";
import { getSessionUser, getDefaultHomeForRole } from "@/lib/auth/session";

export default async function UnauthorizedPage() {
  const user = await getSessionUser();
  const homeUrl = user ? getDefaultHomeForRole(user.role) : "/login";

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4">
      <div className="w-full max-w-md rounded-2xl border border-[#EAECF0] bg-white p-8 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF3F2] text-[#F04438]">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-[#101828]">Permission Denied</h1>
        <p className="mt-2 text-sm text-[#667085]">
          {user
            ? `You are currently signed in as ${user.role.replace("_", " ")}. That role does not have access to this portal.`
            : "You need to sign in with an authorized role to view this page."}
        </p>
        <div className="mt-6 flex flex-col gap-2.5">
          <Link
            href={homeUrl}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#101828] px-4 text-sm font-semibold text-white hover:bg-[#1D2939]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {user ? "Return to Your Portal" : "Go to Login"}
          </Link>
          <Link
            href="/demo"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#D0D5DD] bg-white px-4 text-sm font-medium text-[#101828] hover:bg-[#F8FAFC]"
          >
            <PlayCircle className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
            Switch Demo Role
          </Link>
        </div>
      </div>
    </div>
  );
}
