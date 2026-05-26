import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { PricingCards } from "@/components/PricingCards";

export const metadata: Metadata = {
  title: "Pricing",
};

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <PageHeader
        label="Plans"
        title="Pricing"
        description="Free for everyday use. Pro when your inbox never sleeps."
        centered
      />
      <div className="mt-16">
        <PricingCards />
      </div>
    </div>
  );
}
