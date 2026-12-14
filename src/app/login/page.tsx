"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, ArrowRight, PlayCircle } from "lucide-react";
import { loginSchema } from "@/lib/validation/schemas";
import { z } from "zod";
import { BrandMark } from "@/components/shared/BrandMark";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/StateBlocks";
import { useToast } from "@/components/ui/ToastProvider";

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginFormValues) {
    setServerError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok) {
        setServerError(json?.error?.message || "Invalid email or password.");
        return;
      }

      showToast({
        title: `Welcome, ${json.data.user.name}`,
        description: `Signed in as ${json.data.user.role.replace("_", " ")}`,
        type: "success",
      });
      router.push(json.data.redirectTo || "/");
      router.refresh();
    } catch {
      setServerError("Network error while signing in. Please try again.");
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#F8FAFC] px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Link href="/">
            <BrandMark showTagline />
          </Link>
        </div>

        <div className="rounded-2xl border border-[#EAECF0] bg-white p-6 shadow-xs sm:p-8">
          <h1 className="text-2xl font-bold text-[#101828]">Sign in to your account</h1>
          <p className="mt-1.5 text-sm text-[#667085]">
            Access your Customer, Merchant, Delivery Partner, or Admin portal.
          </p>

          {serverError && (
            <div className="mt-4">
              <ErrorBanner message={serverError} />
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-[#344054]">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="username"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "login-email-err" : undefined}
                {...register("email")}
                placeholder="customer@demo.local"
                className="mt-1.5 h-11 w-full rounded-lg border border-[#D0D5DD] px-3.5 text-sm text-[#101828] focus:border-[#38BDF8] focus:outline-none"
              />
              {errors.email && (
                <p id="login-email-err" className="mt-1 text-xs text-[#F04438]">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-[#344054]">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "login-password-err" : undefined}
                  {...register("password")}
                  placeholder="Enter your password"
                  className="h-11 w-full rounded-lg border border-[#D0D5DD] pl-3.5 pr-11 text-sm text-[#101828] focus:border-[#38BDF8] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-[#667085] hover:bg-[#F8FAFC] hover:text-[#101828]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p id="login-password-err" className="mt-1 text-xs text-[#F04438]">
                  {errors.password.message}
                </p>
              )}
            </div>

            <Button type="submit" loading={isSubmitting} className="w-full" size="lg">
              Sign in
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </form>

          <div className="mt-6 border-t border-[#EAECF0] pt-5">
            <p className="text-xs font-medium text-[#667085]">
              Presenting to a shopkeeper or investor?
            </p>
            <Link
              href="/demo"
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#7DD3FC] bg-[#F0F9FF] px-4 py-2.5 text-sm font-semibold text-[#0369A1] hover:bg-[#E0F2FE]"
            >
              <PlayCircle className="h-4 w-4" aria-hidden="true" />
              Open One-Click Demo Access
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
