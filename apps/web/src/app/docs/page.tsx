import { PageHeader } from "@/components/PageHeader";
import { DOC_SECTIONS } from "@/lib/docs";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Documentation",
};

export default function DocsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <PageHeader
        label="Resources"
        title="Documentation"
        description="Everything you need to install, authenticate, and get value from Inbox Lenz."
      />

      <nav className="mt-10 flex flex-wrap gap-2">
        {DOC_SECTIONS.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            className="border-subtle bg-surface rounded-full border px-4 py-1.5 text-sm font-medium text-brand-700 transition hover:border-brand-200 hover:bg-brand-50 dark:text-brand-300 dark:hover:border-brand-500/40 dark:hover:bg-brand-950/50"
          >
            {section.title}
          </a>
        ))}
      </nav>

      <div className="mt-14 space-y-12">
        {DOC_SECTIONS.map((section) => (
          <section key={section.id} id={section.id} className="scroll-mt-28">
            <h2 className="font-display text-2xl font-semibold tracking-tight">
              {section.title}
            </h2>
            <ul className="mt-5 space-y-3 border-l-2 border-brand-200 pl-6 dark:border-brand-800">
              {section.content.map((line) => (
                <li key={line} className="text-muted leading-relaxed">
                  {line}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <p className="text-muted mt-14 text-sm">
        Still stuck?{" "}
        <Link
          href="/support"
          className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
        >
          Contact support
        </Link>{" "}
        or read the{" "}
        <Link
          href="/faqs"
          className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
        >
          FAQs
        </Link>
        .
      </p>
    </div>
  );
}
