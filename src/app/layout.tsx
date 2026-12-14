import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";
import { brandConfig } from "@/config/brand";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { normalizeLocale } from "@/lib/i18n/translations";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: `${brandConfig.name} — ${brandConfig.tagline}`,
  description:
    "Connected local commerce network linking neighbourhood shops, local customers, and independent delivery partners in Surendranagar, Gujarat.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const locale = normalizeLocale(cookieStore.get("gv_lang")?.value);
  const htmlLang = locale === "HI" ? "hi" : locale === "GU" ? "gu" : "en";

  return (
    <html lang={htmlLang} className={`${inter.variable} ${manrope.variable}`}>
      <body className="min-h-screen bg-[#F8FAFC] text-[#101828] antialiased">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
