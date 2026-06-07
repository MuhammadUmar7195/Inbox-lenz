import { PricingCards } from "@/components/PricingCards";
import { SITE } from "@/lib/site";
import Link from "next/link";

export default function ProductPage() {
  return (
    <>
      <section className="border-subtle hero-mesh relative overflow-hidden border-b">
        <div className="grid-pattern pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32 lg:py-36">
          <p
            className="animate-fade-up text-sm font-semibold uppercase tracking-[0.2em] text-brand-600 dark:text-brand-400"
            style={{ animationDelay: "0ms" }}
          >
            Chrome extension · Gmail & Outlook
          </p>
          <h1
            className="mt-6 max-w-3xl animate-fade-up font-display text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl"
            style={{ animationDelay: "80ms" }}
          >
            Understand any email thread in{" "}
            <span className="bg-gradient-to-r from-brand-600 to-brand-400 bg-clip-text text-transparent dark:from-brand-400 dark:to-brand-200">
              under 30 seconds
            </span>
          </h1>
          <p
            className="text-muted mt-8 max-w-2xl animate-fade-up text-lg leading-relaxed sm:text-xl"
            style={{ animationDelay: "160ms" }}
          >
            {SITE.tagline}
          </p>
          <div
            className="mt-12 flex animate-fade-up flex-wrap gap-4"
            style={{ animationDelay: "240ms" }}
          >
            <Link href="/sign-up" className="btn-primary">
              Start free — 15 summaries/week
            </Link>
            <Link href="/pricing" className="btn-secondary">
              View pricing
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <h2 className="font-display text-3xl font-bold tracking-tight">How it works</h2>
        <p className="text-muted mt-3 max-w-xl">
          Three steps from signup to actionable inbox clarity.
        </p>
        <div className="mt-14 grid gap-8 sm:grid-cols-3">
          {[
            {
              step: "01",
              title: "Sign up & connect",
              desc: "Create your account here, then connect the Chrome extension in one click.",
            },
            {
              step: "02",
              title: "Open your inbox",
              desc: "Use Gmail or Outlook in Chrome. Open any email conversation.",
            },
            {
              step: "03",
              title: "Summarize & act",
              desc: "Get TLDR, owners, deadlines, contradictions, and reply drafts instantly.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="card group p-8 hover:border-brand-200 dark:hover:border-brand-500/40"
            >
              <span className="font-display text-3xl font-bold text-brand-200 dark:text-brand-800">
                {item.step}
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold">{item.title}</h3>
              <p className="text-muted mt-3 text-sm leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-subtle border-t bg-gray-50/50 py-20 dark:bg-zinc-900/30">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight">
              Simple, transparent pricing
            </h2>
            <p className="text-muted mx-auto mt-4 max-w-xl">
              Start free. Upgrade when you need unlimited summaries.
            </p>
          </div>
          <div className="mt-14">
            <PricingCards />
          </div>
        </div>
      </section>
    </>
  );
}
