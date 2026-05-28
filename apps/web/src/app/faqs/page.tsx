import { FaqAccordion } from "@/components/FaqAccordion";
import { PageHeader } from "@/components/PageHeader";
import { FAQ_ITEMS } from "@/lib/faqs";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "FAQs",
};

export default function FaqsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
      <PageHeader
        label="Help"
        title="Frequently asked questions"
        description="Quick answers about plans, auth, privacy, and the extension."
      />
      <div className="mt-12">
        <FaqAccordion items={FAQ_ITEMS} />
      </div>
      <p className="text-muted mt-10 text-center text-sm">
        Need more help?{" "}
        <Link
          href="/support"
          className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
        >
          Reach the Inbox Lenz team
        </Link>
        .
      </p>
    </div>
  );
}
