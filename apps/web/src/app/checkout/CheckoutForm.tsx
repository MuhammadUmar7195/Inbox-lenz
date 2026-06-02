"use client";

import { PLANS } from "@/lib/site";
import { useAuth, useUser } from "@clerk/nextjs";
import { useState } from "react";
import { toast } from "sonner";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export function CheckoutForm() {
  const { user } = useUser();
  const { getToken } = useAuth();
  const email = user?.primaryEmailAddress?.emailAddress ?? "";
  const [loading, setLoading] = useState(false);

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = await getToken();
      const variantId = PLANS.pro.lemonSqueezyVariantId;

      if (!variantId) {
        throw new Error("Lemon Squeezy Variant ID not configured");
      }

      const res = await fetch(`${API_URL}/api/checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ variantId }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create checkout");
      }

      const { url } = await res.json();
      if (url) {
        window.location.href = url;
      } else {
        throw new Error("No checkout URL returned");
      }
    } catch (e) {
      console.error(e);
      toast.error(e instanceof Error ? e.message : "Payment initialization failed");
    } finally {
      setLoading(false);
    }
  };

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
          className="border-subtle text-muted mt-1.5 w-full rounded-xl border bg-gray-50 px-4 py-2.5 text-sm dark:bg-zinc-800/50"
        />
      </div>

      <div className="rounded-xl border border-dashed border-brand-300/80 bg-brand-50/80 px-4 py-3 text-xs leading-relaxed text-brand-900 dark:border-brand-700/50 dark:bg-brand-950/30 dark:text-brand-200">
        Secure checkout via <strong>Lemon Squeezy</strong>. You will be redirected to
        their hosted checkout page to complete your purchase.
      </div>

      <button
        type="submit"
        disabled={loading}
        className="btn-primary w-full disabled:opacity-60"
      >
        {loading ? "Initializing…" : "Upgrade to Pro now"}
      </button>
    </form>
  );
}
