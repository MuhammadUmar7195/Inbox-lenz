import { PageHeader } from "@/components/PageHeader";
import { SITE } from "@/lib/site";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms of Service for ${SITE.name}. Read our terms and conditions for using our email summarization platform and browser extension.`,
};

export default function TermsPage() {
  const lastUpdated = "June 17, 2026";

  const sections = [
    { id: "introduction", title: "1. Introduction" },
    { id: "acceptance", title: "2. Acceptance of Terms" },
    { id: "eligibility", title: "3. Eligibility" },
    { id: "account", title: "4. Your Account" },
    { id: "service-usage", title: "5. Acceptable Use" },
    { id: "billing", title: "6. Billing & Subscriptions" },
    { id: "email-data", title: "7. Email Data & Privacy" },
    { id: "intellectual-property", title: "8. Intellectual Property" },
    { id: "disclaimers", title: "9. Disclaimers" },
    { id: "liability", title: "10. Limitation of Liability" },
    { id: "termination", title: "11. Termination" },
    { id: "contact", title: "12. Contact Us" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="flex flex-col gap-12 lg:flex-row lg:items-start">
        {/* Navigation Sidebar (Desktop) */}
        <aside className="hidden lg:sticky lg:top-24 lg:block lg:w-64 lg:flex-shrink-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            Table of Contents
          </p>
          <nav className="mt-4 space-y-2">
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="text-muted block text-sm transition hover:text-brand-600 dark:hover:text-brand-400"
              >
                {section.title}
              </a>
            ))}
          </nav>
        </aside>

        {/* Content */}
        <div className="max-w-3xl flex-1">
          <PageHeader
            label="Legal"
            title="Terms of Service"
            description={`Last updated on ${lastUpdated}. Please read these terms carefully before using ${SITE.name}.`}
          />

          <div className="text-muted mt-12 space-y-10 text-sm leading-relaxed sm:text-base">
            <section id="introduction" className="scroll-mt-24 space-y-3">
              <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">
                1. Introduction
              </h2>
              <p>
                Welcome to <strong>{SITE.name}</strong>. We provide a SaaS platform and
                browser extension that helps you turn overloaded email inboxes into
                actionable knowledge using AI summarization.
              </p>
              <p>
                These Terms of Service (&quot;Terms&quot;) govern your access to and use
                of our website (
                <Link
                  href="/"
                  className="text-brand-600 hover:underline dark:text-brand-400"
                >
                  inboxlenz.site
                </Link>
                ), browser extension, and all related services (collectively, the
                &quot;Service&quot;). By accessing or using the Service, you agree to be
                bound by these Terms.
              </p>
            </section>

            <section id="acceptance" className="scroll-mt-24 space-y-3">
              <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">
                2. Acceptance of Terms
              </h2>
              <p>
                By creating an account, installing the browser extension, or otherwise
                using the Service, you confirm that you have read, understood, and agree
                to these Terms and our{" "}
                <Link
                  href="/privacy"
                  className="text-brand-600 hover:underline dark:text-brand-400"
                >
                  Privacy Policy
                </Link>
                .
              </p>
              <p>
                If you do not agree to these Terms, you must not use the Service. We
                reserve the right to update these Terms at any time. Continued use of the
                Service after any changes constitutes your acceptance of the revised
                Terms.
              </p>
            </section>

            <section id="eligibility" className="scroll-mt-24 space-y-3">
              <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">
                3. Eligibility
              </h2>
              <p>To use {SITE.name}, you must:</p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  Be at least 13 years of age (or the minimum age in your jurisdiction).
                </li>
                <li>Have the legal capacity to enter into a binding agreement.</li>
                <li>
                  Not be barred from using the Service under any applicable law or
                  regulation.
                </li>
                <li>
                  Use the Service only for lawful purposes and in accordance with these
                  Terms.
                </li>
              </ul>
            </section>

            <section id="account" className="scroll-mt-24 space-y-3">
              <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">
                4. Your Account
              </h2>
              <p>
                You must create an account to access the Service. You are responsible for
                maintaining the confidentiality of your login credentials and for all
                activities that occur under your account.
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>Accurate Information:</strong> You agree to provide accurate,
                  current, and complete information during registration and to keep it
                  updated.
                </li>
                <li>
                  <strong>Account Security:</strong> You must notify us immediately at{" "}
                  <a
                    href={`mailto:${SITE.supportEmail}`}
                    className="text-brand-600 hover:underline dark:text-brand-400"
                  >
                    {SITE.supportEmail}
                  </a>{" "}
                  if you suspect any unauthorized use of your account.
                </li>
                <li>
                  <strong>One Account Per User:</strong> You may not create multiple
                  accounts to circumvent usage limits or plan restrictions.
                </li>
              </ul>
            </section>

            <section id="service-usage" className="scroll-mt-24 space-y-3">
              <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">
                5. Acceptable Use
              </h2>
              <p>
                You agree to use {SITE.name} only for its intended purpose. The following
                actions are strictly prohibited:
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  Attempting to reverse-engineer, decompile, or disassemble any part of
                  the Service.
                </li>
                <li>
                  Using automated tools, bots, or scripts to abuse the API or circumvent
                  rate limits.
                </li>
                <li>
                  Sharing your account credentials or API access with third parties.
                </li>
                <li>
                  Using the Service to process data in violation of any applicable privacy
                  laws.
                </li>
                <li>
                  Attempting to gain unauthorized access to other users&apos; data or our
                  backend systems.
                </li>
                <li>
                  Using the Service for any unlawful, harmful, or fraudulent purpose.
                </li>
              </ul>
              <p>
                We reserve the right to suspend or terminate accounts that violate these
                guidelines without notice.
              </p>
            </section>

            <section id="billing" className="scroll-mt-24 space-y-3">
              <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">
                6. Billing & Subscriptions
              </h2>
              <div className="space-y-2 border-l-2 border-brand-500 bg-gray-50/50 py-1 pl-4 dark:bg-zinc-900/20">
                <p>
                  <strong>Free Plan:</strong> The Free plan allows up to 15 email thread
                  summaries per week at no charge. Usage limits reset every Monday at
                  midnight UTC.
                </p>
                <p>
                  <strong>Pro Plan:</strong> The Pro plan is a monthly subscription billed
                  through <strong>Lemon Squeezy</strong>, our Merchant of Record. Payments
                  are processed securely and we never store your credit card information.
                </p>
                <p>
                  <strong>Cancellation:</strong> You may cancel your Pro subscription at
                  any time. Your plan remains active until the end of the current billing
                  period. No partial refunds are issued for unused time unless required by
                  law.
                </p>
                <p>
                  <strong>Price Changes:</strong> We reserve the right to change our
                  pricing with 30 days&apos; notice. Changes will not affect your current
                  billing period.
                </p>
              </div>
            </section>

            <section id="email-data" className="scroll-mt-24 space-y-3">
              <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">
                7. Email Data & Privacy
              </h2>
              <p>
                When you use the Service, our browser extension reads the email thread
                currently open in your Gmail or Outlook inbox solely to generate a
                summary. By using the Service, you grant us a limited, non-exclusive,
                temporary license to process this email content for the sole purpose of
                delivering the requested summary.
              </p>
              <p>
                We do not store raw email content in persistent databases. For full
                details on how we handle your data, please read our{" "}
                <Link
                  href="/privacy"
                  className="text-brand-600 hover:underline dark:text-brand-400"
                >
                  Privacy Policy
                </Link>
                .
              </p>
            </section>

            <section id="intellectual-property" className="scroll-mt-24 space-y-3">
              <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">
                8. Intellectual Property
              </h2>
              <p>
                All content, branding, software, and technology comprising the Service —
                including the website, browser extension code, UI designs, and AI prompts
                — are the exclusive intellectual property of {SITE.name} and are protected
                by applicable copyright, trademark, and intellectual property laws.
              </p>
              <p>
                You are granted a limited, non-transferable, revocable license to use the
                Service solely for your personal or internal business purposes. You may
                not copy, reproduce, distribute, or create derivative works from any part
                of the Service without our explicit written permission.
              </p>
              <p>
                AI-generated summaries produced by the Service are provided to you for
                your personal use. {SITE.name} makes no claim of ownership over the
                content of your emails.
              </p>
            </section>

            <section id="disclaimers" className="scroll-mt-24 space-y-3">
              <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">
                9. Disclaimers
              </h2>
              <p>
                The Service is provided on an <strong>&quot;as is&quot;</strong> and{" "}
                <strong>&quot;as available&quot;</strong> basis without warranties of any
                kind, either express or implied, including but not limited to warranties
                of merchantability, fitness for a particular purpose, or non-infringement.
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  AI-generated summaries may contain inaccuracies. They are not a
                  substitute for reading the original email thread and should not be
                  relied upon for critical decisions.
                </li>
                <li>
                  We do not guarantee uninterrupted, error-free, or secure access to the
                  Service at all times.
                </li>
                <li>
                  We are not responsible for any actions taken based on AI-generated
                  content produced by the Service.
                </li>
              </ul>
            </section>

            <section id="liability" className="scroll-mt-24 space-y-3">
              <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">
                10. Limitation of Liability
              </h2>
              <p>
                To the maximum extent permitted by applicable law, {SITE.name} and its
                founders, employees, and affiliates shall not be liable for any indirect,
                incidental, consequential, special, or punitive damages arising from your
                use of or inability to use the Service — including but not limited to loss
                of data, revenue, or business opportunities.
              </p>
              <p>
                Our total cumulative liability to you for any claims arising under these
                Terms shall not exceed the amount you paid to us in the 12 months
                preceding the claim, or $10 USD, whichever is greater.
              </p>
            </section>

            <section id="termination" className="scroll-mt-24 space-y-3">
              <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">
                11. Termination
              </h2>
              <p>
                You may delete your account at any time from within the Service. Upon
                deletion, your data will be permanently removed from our systems within 30
                days in accordance with our Privacy Policy.
              </p>
              <p>
                We reserve the right to suspend or terminate your access to the Service at
                any time, with or without notice, if you violate these Terms or if we
                determine that continued access poses a risk to the security or integrity
                of the Service.
              </p>
              <p>
                Upon termination, all rights granted to you under these Terms will
                immediately cease. Sections 8, 9, and 10 survive termination.
              </p>
            </section>

            <section id="contact" className="scroll-mt-24 space-y-3">
              <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">
                12. Contact Us
              </h2>
              <p>
                If you have any questions about these Terms of Service, please contact us
                at:
              </p>
              <div className="card mt-2 max-w-sm p-5">
                <p className="font-medium text-gray-900 dark:text-white">
                  {SITE.name} Support
                </p>
                <p className="text-sm">
                  Email:{" "}
                  <a
                    href={`mailto:${SITE.supportEmail}`}
                    className="text-brand-600 hover:underline dark:text-brand-400"
                  >
                    {SITE.supportEmail}
                  </a>
                </p>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
