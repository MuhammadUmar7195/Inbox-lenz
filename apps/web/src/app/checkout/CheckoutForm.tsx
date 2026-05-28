"use client";

import { PLANS } from "@/lib/site";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { useState } from "react";

const inputClass =
  "mt-1.5 w-full rounded-xl border border-subtle bg-gray-50 px-4 py-2.5 text-sm text-muted dark:bg-zinc-800/50";

export function CheckoutForm() {
  const { user } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress ?? "";
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    setLoading(false);
    setDone(true);
  };

  if (done) {
    return (
      <div className="card mt-10 border-green-200 bg-green-50/80 p-8 dark:border-green-900 dark:bg-green-950/40">
        <h2 className="font-display text-lg font-semibold text-green-900 dark:text-green-200">
          Payment successful (demo)
        </h2>
        <p className="mt-3 text-sm text-green-800 dark:text-green-300/90">
          Pro is activated for <strong>{email}</strong>. Enjoy unlimited summaries.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex text-sm font-semibold text-brand-600 hover:underline dark:text-brand-400"
        >
          Return to home →
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => void handlePay(e)} className="card mt-10 space-y-6 p-8">
      <div className="rounded-xl border border-brand-200/60 bg-brand-50/50 p-5 dark:border-brand-500/30 dark:bg-brand-950/40">
        <p className="font-display font-semibold">{PLANS.pro.name} plan</p>
        <p className="mt-2 font-display text-3xl font-bold tracking-tight text-brand-700 dark:text-brand-300">
          {PLANS.pro.price}{" "}
          <span className="text-muted text-base font-normal">{PLANS.pro.period}</span>
        </p>
        <p className="text-muted mt-2 text-sm">{PLANS.pro.summaries}</p>
      </div>

      <div>
        <label htmlFor="checkout-email" className="text-sm font-medium">
          Email
        </label>
        <input
          id="checkout-email"
          type="email"
          readOnly
          value={email}
          className={inputClass}
        />
      </div>

      <div className="rounded-xl border border-dashed border-amber-300/80 bg-amber-50/80 px-4 py-3 text-xs leading-relaxed text-amber-900 dark:border-amber-700/50 dark:bg-amber-950/30 dark:text-amber-200">
        Dummy checkout — no card is charged. Replace this flow with Stripe or another
        provider when ready.
      </div>

      <div>
        <label className="text-muted text-sm font-medium">Card (demo)</label>
        <input
          type="text"
          placeholder="4242 4242 4242 4242"
          className={`${inputClass} opacity-60`}
          disabled
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="btn-primary w-full disabled:opacity-60"
      >
        {loading ? "Processing…" : "Complete payment — $5"}
      </button>
    </form>
  );
}
