import { PLANS } from "@/lib/site";
import Link from "next/link";

export function PricingCards() {
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="card flex h-full flex-col p-8">
        <div className="flex-1">
          <h3 className="font-display text-xl font-semibold">{PLANS.free.name}</h3>
          <p className="mt-3">
            <span className="font-display text-5xl font-bold tracking-tight">
              {PLANS.free.price}
            </span>
            <span className="text-muted ml-2">{PLANS.free.period}</span>
          </p>
          <p className="mt-3 text-sm font-semibold text-brand-600 dark:text-brand-400">
            {PLANS.free.summaries}
          </p>
          <ul className="mt-8 space-y-3">
            {PLANS.free.features.map((f) => (
              <li
                key={f.text}
                className={`flex gap-3 text-sm ${f.included ? "text-muted" : "text-gray-500 dark:text-gray-400"}`}
              >
                {f.included ? (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                    ✓
                  </span>
                ) : (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs text-gray-500 dark:bg-zinc-800 dark:text-gray-400">
                    ✕
                  </span>
                )}
                {f.text}
              </li>
            ))}
          </ul>
        </div>
        <Link href="/sign-up" className="btn-secondary mt-10 block w-full text-center">
          Get started free
        </Link>
      </div>

      <div className="card relative flex h-full flex-col overflow-hidden border-2 border-brand-500 p-8 shadow-glow dark:border-brand-500/60 dark:shadow-glow-dark">
        <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-brand-400/20 blur-3xl dark:bg-brand-500/10" />
        <div className="flex-1">
          <h3 className="font-display text-xl font-semibold">{PLANS.pro.name}</h3>
          <p className="mt-3">
            <span className="font-display text-5xl font-bold tracking-tight">
              {PLANS.pro.price}
            </span>
            <span className="text-muted ml-2">{PLANS.pro.period}</span>
          </p>
          <p className="mt-3 text-sm font-semibold text-brand-600 dark:text-brand-400">
            {PLANS.pro.summaries}
          </p>
          <ul className="mt-8 space-y-3">
            {PLANS.pro.features.map((f) => (
              <li
                key={f.text}
                className={`flex gap-3 text-sm ${f.included ? "text-muted" : "text-gray-500 dark:text-gray-400"}`}
              >
                {f.included ? (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs text-white dark:bg-brand-500">
                    ✓
                  </span>
                ) : (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs text-gray-500 dark:bg-zinc-800 dark:text-gray-400">
                    ✕
                  </span>
                )}
                {f.text}
              </li>
            ))}
          </ul>
        </div>
        <Link href="/checkout" className="btn-primary mt-10 block w-full text-center">
          Upgrade to Pro
        </Link>
      </div>
    </div>
  );
}
