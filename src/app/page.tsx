import React from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import {
  Store,
  ShoppingBag,
  Truck,
  ArrowRight,
  CheckCircle2,
  Clock,
  CalendarClock,
  Globe,
  MessageSquare,
  Sparkles,
  LayoutDashboard,
  ShieldCheck,
  PlayCircle,
  MapPin,
  Smartphone,
} from "lucide-react";
import { BrandMark } from "@/components/shared/BrandMark";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { getTranslations, normalizeLocale } from "@/lib/i18n/translations";
import { brandConfig } from "@/config/brand";
import { getSessionUser, getDefaultHomeForRole } from "@/lib/auth/session";

export default async function LandingPage() {
  const cookieStore = await cookies();
  const locale = normalizeLocale(cookieStore.get("gv_lang")?.value);
  const t = getTranslations(locale);
  const user = await getSessionUser();

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#101828]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[#EAECF0] bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link href="/" aria-label="Gen-Vyapar Home">
            <BrandMark showTagline />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 text-sm font-medium text-[#475467] lg:flex"
          >
            <a href="#top" className="hover:text-[#101828]">
              {t.nav.home}
            </a>
            <a href="#how-it-works" className="hover:text-[#101828]">
              {t.nav.howItWorks}
            </a>
            <a href="#for-customers" className="hover:text-[#101828]">
              {t.nav.forCustomers}
            </a>
            <a href="#for-shopkeepers" className="hover:text-[#101828]">
              {t.nav.forShopkeepers}
            </a>
            <a href="#for-delivery" className="hover:text-[#101828]">
              {t.nav.forDelivery}
            </a>
            <a href="#about" className="hover:text-[#101828]">
              {t.nav.aboutUs}
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:block">
              <LanguageSwitcher currentLocale={locale} compact />
            </div>
            {user ? (
              <Link
                href={getDefaultHomeForRole(user.role)}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#101828] px-4 text-sm font-semibold text-white hover:bg-[#1D2939]"
              >
                Open Portal
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex h-10 items-center rounded-lg border border-[#D0D5DD] bg-white px-3.5 text-sm font-medium text-[#101828] hover:bg-[#F8FAFC]"
                >
                  {t.nav.login}
                </Link>
                <Link
                  href="/demo"
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#101828] px-4 text-sm font-semibold text-white hover:bg-[#1D2939]"
                >
                  {t.nav.getStarted}
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="top" className="border-b border-[#EAECF0] bg-white py-14 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#EAECF0] bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-[#344054]">
              <MapPin className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
              <span>{t.brand.demoBadge}</span>
            </div>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#101828] sm:text-5xl sm:leading-[1.12]">
              {t.landing.heroTitle}
            </h1>

            <p className="mt-5 max-w-xl text-base text-[#475467] sm:text-lg">
              {t.landing.heroSubtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/customer"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#101828] px-5 text-sm font-semibold text-white hover:bg-[#1D2939]"
              >
                {t.landing.primaryCta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/shop/neighbourhood-demo-store"
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#D0D5DD] bg-white px-5 text-sm font-semibold text-[#101828] hover:bg-[#F8FAFC]"
              >
                {t.landing.secondaryCta}
              </Link>
              <Link
                href="/demo"
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#7DD3FC] bg-[#F0F9FF] px-4 text-sm font-semibold text-[#0369A1] hover:bg-[#E0F2FE]"
              >
                <PlayCircle className="h-4 w-4" aria-hidden="true" />
                {t.nav.startDemo}
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-[#EAECF0] pt-6 text-xs text-[#667085]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#12B76A]" aria-hidden="true" />
                Independent local shops, zero warehouses
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#12B76A]" aria-hidden="true" />
                Shared catalogue &amp; direct storefront
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#12B76A]" aria-hidden="true" />
                English • हिंदी • ગુજરાતી
              </span>
            </div>
          </div>

          {/* Connected Ecosystem Visual */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-[#EAECF0] bg-[#F8FAFC] p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-[#EAECF0] pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#667085]">
                    Connected Network Architecture
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#101828]">
                    One Source of Truth • 4 Synchronized Portals
                  </p>
                </div>
                <span className="rounded-full border border-[#ABEFC6] bg-[#ECFDF3] px-2.5 py-0.5 text-[11px] font-semibold text-[#067647]">
                  Live Demo Ready
                </span>
              </div>

              <div className="mt-5 grid gap-3.5 sm:grid-cols-3">
                <div className="rounded-xl border border-[#EAECF0] bg-white p-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF8FF] text-[#0284C7]">
                    <Smartphone className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h2 className="mt-3 text-sm font-semibold text-[#101828]">Customer</h2>
                  <p className="mt-1 text-xs text-[#667085]">
                    Browses local shops on phone &amp; orders with immediate or scheduled slots.
                  </p>
                </div>

                <div className="rounded-xl border border-[#EAECF0] bg-white p-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#101828] text-[#38BDF8]">
                    <Store className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h2 className="mt-3 text-sm font-semibold text-[#101828]">Shopkeeper</h2>
                  <p className="mt-1 text-xs text-[#667085]">
                    Gets an individual web storefront, live stock control, and order inbox.
                  </p>
                </div>

                <div className="rounded-xl border border-[#EAECF0] bg-white p-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#ECFDF3] text-[#12B76A]">
                    <Truck className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h2 className="mt-3 text-sm font-semibold text-[#101828]">Delivery Partner</h2>
                  <p className="mt-1 text-xs text-[#667085]">
                    Accepts ready pickups nearby and completes delivery via 4-digit code.
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-[#EAECF0] bg-[#101828] p-4 text-white">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-[#38BDF8]">
                      DEMO STOREFRONT LIVE
                    </p>
                    <p className="mt-0.5 text-sm font-semibold">
                      Neighbourhood Demo Store • Surendranagar
                    </p>
                  </div>
                  <Link
                    href="/shop/neighbourhood-demo-store"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#101828] hover:bg-[#F8FAFC]"
                  >
                    Visit Storefront
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0284C7]">
              Simple Three-Step Workflow
            </p>
            <h2 className="mt-2 text-2xl font-bold text-[#101828] sm:text-3xl">
              {t.landing.howItWorksTitle}
            </h2>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                icon: Store,
                title: t.landing.step1Title,
                desc: t.landing.step1Desc,
              },
              {
                step: "02",
                icon: ShoppingBag,
                title: t.landing.step2Title,
                desc: t.landing.step2Desc,
              },
              {
                step: "03",
                icon: Truck,
                title: t.landing.step3Title,
                desc: t.landing.step3Desc,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-xl border border-[#EAECF0] bg-white p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F8FAFC] text-[#101828] border border-[#EAECF0]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-bold text-[#98A2B3]">{item.step}</span>
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-[#101828]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#475467]">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Role Value Sections */}
      <section className="border-y border-[#EAECF0] bg-white py-16">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-3">
          {/* For Customers */}
          <div id="for-customers" className="rounded-xl border border-[#EAECF0] bg-[#F8FAFC] p-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF8FF] px-3 py-1 text-xs font-semibold text-[#0284C7]">
              For Customers
            </span>
            <h3 className="mt-4 text-xl font-bold text-[#101828]">
              Shop locally with real-time clarity
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#475467]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#12B76A]" aria-hidden="true" />
                Universal marketplace plus direct store websites
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#12B76A]" aria-hidden="true" />
                Live product stock &amp; transparent INR pricing
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#12B76A]" aria-hidden="true" />
                Immediate or scheduled delivery time slots
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#12B76A]" aria-hidden="true" />
                8-stage order tracking with secure delivery code
              </li>
            </ul>
            <Link
              href="/customer"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#101828] hover:text-[#0284C7]"
            >
              Open Customer Marketplace <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* For Shopkeepers */}
          <div id="for-shopkeepers" className="rounded-xl border border-[#EAECF0] bg-[#F8FAFC] p-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#101828] px-3 py-1 text-xs font-semibold text-white">
              For Shopkeepers
            </span>
            <h3 className="mt-4 text-xl font-bold text-[#101828]">
              Your digital storefront &amp; operations hub
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#475467]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#12B76A]" aria-hidden="true" />
                Your own shareable web storefront (/shop/your-store)
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#12B76A]" aria-hidden="true" />
                Product, price, and low-stock inventory management
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#12B76A]" aria-hidden="true" />
                Online order inbox with accept, prepare &amp; ready flow
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#12B76A]" aria-hidden="true" />
                Local customer reach, delivery coordination &amp; analytics
              </li>
            </ul>
            <Link
              href="/demo"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#101828] hover:text-[#0284C7]"
            >
              Try Merchant Dashboard <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* For Delivery Partners */}
          <div id="for-delivery" className="rounded-xl border border-[#EAECF0] bg-[#F8FAFC] p-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF3] px-3 py-1 text-xs font-semibold text-[#067647]">
              For Delivery Partners
            </span>
            <h3 className="mt-4 text-xl font-bold text-[#101828]">
              Fair local tasks with clear verification
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#475467]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#12B76A]" aria-hidden="true" />
                Receive available delivery requests when online
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#12B76A]" aria-hidden="true" />
                Accept assignments with atomic anti-conflict locking
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#12B76A]" aria-hidden="true" />
                Manage shop pickups &amp; out-for-delivery status
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#12B76A]" aria-hidden="true" />
                Complete deliveries securely using 4-digit customer code
              </li>
            </ul>
            <Link
              href="/demo"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#101828] hover:text-[#0284C7]"
            >
              Try Delivery Portal <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Platform Features Grid */}
      <section id="about" className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0284C7]">
                Platform Capabilities
              </p>
              <h2 className="mt-2 text-2xl font-bold text-[#101828] sm:text-3xl">
                Built for Indian neighbourhood commerce
              </h2>
            </div>
            <LanguageSwitcher currentLocale={locale} />
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: ShoppingBag, title: "Universal Marketplace", desc: "One shared discovery experience for local shoppers." },
              { icon: Store, title: "Individual Shop Websites", desc: "Shareable /shop/[slug] website powered by the same inventory." },
              { icon: LayoutDashboard, title: "Merchant Dashboard", desc: "Real-time order inbox, product catalogue, and stock controls." },
              { icon: Clock, title: "Immediate Delivery", desc: "Dispatch orders as soon as the merchant packs them." },
              { icon: CalendarClock, title: "Scheduled Delivery", desc: "Date and time-slot selection for planned family shopping." },
              { icon: MessageSquare, title: "WhatsApp-Ready Experience", desc: "Structured conversation mockup and shareable order links." },
              { icon: Sparkles, title: "AI Assistance Vision", desc: "Safe merchant helper for descriptions, categories, and summaries." },
              { icon: Globe, title: "Multilingual Support", desc: "English, हिंदी, and ગુજરાતી built cleanly into the UI." },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-xl border border-[#EAECF0] bg-white p-5"
                >
                  <Icon className="h-5 w-5 text-[#0284C7]" aria-hidden="true" />
                  <h3 className="mt-3 text-sm font-semibold text-[#101828]">
                    {feat.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#667085]">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Demo CTA Banner */}
      <section className="pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#101828] p-8 text-white sm:flex-row sm:items-center">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#38BDF8]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                INTERACTIVE STAKEHOLDER DEMO
              </div>
              <h2 className="mt-2 text-2xl font-bold">
                Walk through the entire ecosystem in 5 minutes
              </h2>
              <p className="mt-1 text-sm text-[#D0D5DD]">
                Switch seamlessly between Customer, Merchant, Delivery Partner, and Admin portals using real PostgreSQL data.
              </p>
            </div>
            <Link
              href="/demo"
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-lg bg-[#38BDF8] px-5 text-sm font-semibold text-[#101828] hover:bg-[#7DD3FC]"
            >
              <PlayCircle className="h-4 w-4" aria-hidden="true" />
              {t.nav.startDemo}
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#EAECF0] bg-white py-10">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          <div>
            <BrandMark showTagline />
            <p className="mt-3 text-xs text-[#667085]">
              {brandConfig.tagline} Supporting local merchants in {brandConfig.pilotLocationLabel}.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#101828]">
              Portals
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-[#667085]">
              <li><Link href="/customer" className="hover:text-[#101828]">Customer Marketplace</Link></li>
              <li><Link href="/shop/neighbourhood-demo-store" className="hover:text-[#101828]">Neighbourhood Demo Store</Link></li>
              <li><Link href="/demo" className="hover:text-[#101828]">Demo Presentation Mode</Link></li>
              <li><Link href="/login" className="hover:text-[#101828]">Account Sign In</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#101828]">
              Company
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-[#667085]">
              <li><a href="#about" className="hover:text-[#101828]">About</a></li>
              <li><a href="#how-it-works" className="hover:text-[#101828]">How It Works</a></li>
              <li><a href={`mailto:${brandConfig.supportEmail}`} className="hover:text-[#101828]">Contact ({brandConfig.supportEmail})</a></li>
              <li><Link href="/demo#walkthrough" className="hover:text-[#101828]">Demo Guide</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#101828]">
              Governance &amp; Support
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-[#667085]">
              <li><Link href="/login" className="hover:text-[#101828]">Privacy Policy (Pilot Notice)</Link></li>
              <li><Link href="/login" className="hover:text-[#101828]">Terms of Demo Use</Link></li>
              <li><span>Customer Support: {brandConfig.supportPhone}</span></li>
              <li><span>Languages: English | हिंदी | ગુજરાતી</span></li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
