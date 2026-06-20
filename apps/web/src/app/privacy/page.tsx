import { PageHeader } from "@/components/PageHeader";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SITE } from "@/lib/site";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy Policy for ${SITE.name}. Learn how we protect your email data and manage account information.`,
};

export default function PrivacyPage() {
  const lastUpdated = "June 17, 2026";

  const sections = [
    { id: "introduction", title: "1. Introduction" },
    { id: "information-collection", title: "2. Information We Collect" },
    { id: "email-data-handling", title: "3. Email Data & AI Processing" },
    { id: "information-usage", title: "4. How We Use Your Information" },
    { id: "data-sharing", title: "5. Data Sharing & Third Parties" },
    { id: "data-security", title: "6. Data Security & Retention" },
    { id: "user-rights", title: "7. Your Rights & Choices (GDPR/CCPA)" },
    { id: "cookies", title: "8. Cookies & Local Storage" },
    { id: "children", title: "9. Children's Privacy" },
    { id: "changes", title: "10. Changes to This Policy" },
    { id: "contact", title: "11. Contact Us" },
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
            title="Privacy Policy"
            description={`Last updated on ${lastUpdated}. We are committed to transparency and safeguarding your personal and email data.`}
          />

          <div className="text-muted mt-12 space-y-10 text-sm leading-relaxed sm:text-base">
            <section id="introduction" className="scroll-mt-24 space-y-3">
              <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">
                1. Introduction
              </h2>
              <p>
                Welcome to <strong>{SITE.name}</strong>. We provide a SaaS platform and
                browser extension designed to help you turn overloaded email inboxes into
                actionable knowledge.
              </p>
              <p>
                This Privacy Policy explains how we collect, use, share, and protect your
                information when you visit our website (
                <Link
                  href="/"
                  className="text-brand-600 hover:underline dark:text-brand-400"
                >
                  inboxlenz.site
                </Link>
                ), use our browser extension, and subscribe to our services. By using our
                services, you consent to the practices described in this policy.
              </p>
            </section>

            <section id="information-collection" className="scroll-mt-24 space-y-3">
              <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">
                2. Information We Collect
              </h2>
              <p>
                We collect information to provide a secure, personalized, and efficient
                experience:
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>Account Information:</strong> When you register or sign in, we
                  collect your name, email address, and authentication credentials. This
                  service is facilitated securely by our identity provider,{" "}
                  <strong>Clerk</strong>.
                </li>
                <li>
                  <strong>Billing & Subscription Info:</strong> If you upgrade to a paid
                  plan, payments are processed by <strong>Lemon Squeezy</strong> (our
                  Merchant of Record). They collect your billing address and payment
                  details. We only store subscription metadata (plan type, status, and
                  renewal dates) and never store credit card numbers.
                </li>
                <li>
                  <strong>Technical & Usage Data:</strong> We automatically collect
                  information about how you use our browser extension and website,
                  including browser type, operating system, extension version, and
                  performance diagnostics.
                </li>
              </ul>
            </section>

            <section id="email-data-handling" className="scroll-mt-24 space-y-3">
              <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">
                3. Email Data & AI Processing
              </h2>
              <p>
                Because {SITE.name} interfaces with your inbox (Gmail and Outlook), we
                treat your email data with the highest standard of confidentiality and
                security:
              </p>
              <div className="space-y-2 border-l-2 border-brand-500 bg-gray-50/50 py-1 pl-4 dark:bg-zinc-900/20">
                <p>
                  <strong>How the Extension Accesses Data:</strong> When you trigger a
                  summary, the browser extension reads the active email thread (subject,
                  sender, timestamp, and message body).
                </p>
                <p>
                  <strong>Transient API Processing:</strong> This email text is encrypted
                  and sent to our secure backend API. It is passed transiently to Large
                  Language Model (LLM) providers (such as OpenAI, Anthropic, or Google
                  Cloud) to generate the summaries and action items.
                </p>
                <p>
                  <strong>No Retention of Raw Emails:</strong> We do <strong>not</strong>{" "}
                  write your raw email bodies or email headers to persistent databases.
                  They are held in memory solely for the duration of the API call and
                  immediately purged.
                </p>
                <p>
                  <strong>Zero Training:</strong> We have strict API agreements with our
                  LLM providers ensuring that any data sent via our API is{" "}
                  <strong>never</strong> used to train their models.
                </p>
                <p>
                  <strong>Local Storage:</strong> Summaries are stored in your browser's
                  local cache so you don't have to regenerate them. You can clear this
                  cache at any time inside the extension settings.
                </p>
              </div>
            </section>

            <section id="information-usage" className="scroll-mt-24 space-y-3">
              <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">
                4. How We Use Your Information
              </h2>
              <p>We use the collected information for the following purposes:</p>
              <ul className="list-disc space-y-2 pl-5">
                <li>To authenticate users and secure account access.</li>
                <li>To generate email thread summaries and smart reply drafts.</li>
                <li>
                  To process billing, maintain active subscriptions, and prevent fraud.
                </li>
                <li>
                  To monitor application performance, fix bugs, and improve the user
                  experience.
                </li>
                <li>
                  To communicate with you regarding updates, support requests, and service
                  announcements.
                </li>
              </ul>
            </section>

            <section id="data-sharing" className="scroll-mt-24 space-y-3">
              <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">
                5. Data Sharing & Third Parties
              </h2>
              <p>
                We do not sell, rent, or trade your personal data. We only share data with
                trustworthy third-party sub-processors essential to operating our SaaS:
              </p>
              <div className="mt-4 overflow-hidden rounded-xl border border-zinc-200/80 bg-white/50 dark:border-zinc-800/80 dark:bg-zinc-950/20">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[180px]">Service Partner</TableHead>
                      <TableHead>Purpose</TableHead>
                      <TableHead>Data Handled</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-semibold text-zinc-900 dark:text-zinc-100">
                        Clerk
                      </TableCell>
                      <TableCell>User Authentication & Profile</TableCell>
                      <TableCell className="text-zinc-600 dark:text-zinc-400">
                        Email, Name, Auth tokens
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-semibold text-zinc-900 dark:text-zinc-100">
                        Lemon Squeezy
                      </TableCell>
                      <TableCell>Billing & Subscription Management</TableCell>
                      <TableCell className="text-zinc-600 dark:text-zinc-400">
                        Billing info, Payment status
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-semibold text-zinc-900 dark:text-zinc-100">
                        LLM Providers (API)
                      </TableCell>
                      <TableCell>AI Summarization & Drafts</TableCell>
                      <TableCell className="text-zinc-600 dark:text-zinc-400">
                        Transient email content (zero-retention)
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-semibold text-zinc-900 dark:text-zinc-100">
                        Vercel / Hosting
                      </TableCell>
                      <TableCell>Web Application Hosting</TableCell>
                      <TableCell className="text-zinc-600 dark:text-zinc-400">
                        Encrypted backend traffic
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </section>

            <section id="data-security" className="scroll-mt-24 space-y-3">
              <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">
                6. Data Security & Retention
              </h2>
              <p>
                We implement robust security measures, including HTTPS encryption in
                transit and AES encryption at rest, to prevent unauthorized access.
              </p>
              <p>
                Account profiles and billing status are retained as long as your account
                exists. If you choose to delete your account, this data will be
                permanently deleted from our databases and sub-processors within 30 days.
              </p>
            </section>

            <section id="user-rights" className="scroll-mt-24 space-y-3">
              <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">
                7. Your Rights & Choices (GDPR/CCPA)
              </h2>
              <p>
                Depending on your location, you may have legal rights regarding your
                personal data:
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>Access & Export:</strong> Request a copy of the personal data we
                  hold about you.
                </li>
                <li>
                  <strong>Correction:</strong> Correct inaccurate or incomplete
                  information.
                </li>
                <li>
                  <strong>Deletion:</strong> Request that we erase your personal data.
                </li>
                <li>
                  <strong>Data Portability:</strong> Request transfer of your data to
                  another service provider.
                </li>
              </ul>
              <p>
                To exercise any of these rights, please contact us at{" "}
                <a
                  href={`mailto:${SITE.supportEmail}`}
                  className="text-brand-600 hover:underline dark:text-brand-400"
                >
                  {SITE.supportEmail}
                </a>
                .
              </p>
            </section>

            <section id="cookies" className="scroll-mt-24 space-y-3">
              <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">
                8. Cookies & Local Storage
              </h2>
              <p>
                We use necessary cookies for session persistence and login validation
                (managed via Clerk).
              </p>
              <p>
                We also use local storage within the browser extension to cache your email
                summaries. You can clear this cache at any time by accessing the extension
                dashboard or clearing your browser data.
              </p>
            </section>

            <section id="children" className="scroll-mt-24 space-y-3">
              <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">
                9. Children's Privacy
              </h2>
              <p>
                Our services are not designed for or targeted at children under the age of
                13. We do not knowingly collect personal information from children. If you
                become aware that a child has provided us with personal information,
                please contact us.
              </p>
            </section>

            <section id="changes" className="scroll-mt-24 space-y-3">
              <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">
                10. Changes to This Policy
              </h2>
              <p>
                We may update this Privacy Policy from time to time to reflect changes in
                our technology or legal requirements. When updates are made, we will
                revise the "Last updated" date at the top of this page.
              </p>
            </section>

            <section id="contact" className="scroll-mt-24 space-y-3">
              <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">
                11. Contact Us
              </h2>
              <p>
                If you have any questions or feedback regarding this Privacy Policy or how
                your data is handled, please reach out to us at:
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
