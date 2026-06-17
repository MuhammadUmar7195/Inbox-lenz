import { SITE } from "@/lib/site";
import Link from "next/link";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-subtle border-t bg-gray-50/80 dark:bg-zinc-900/50">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-14 sm:px-6 md:flex-row md:justify-between">
        <div>
          <Logo />
          <p className="text-muted mt-4 max-w-xs text-sm leading-relaxed">
            {SITE.tagline}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
          {[
            {
              title: "Product",
              links: [
                { href: "/", label: "Overview" },
                { href: "/pricing", label: "Pricing" },
                { href: "/faqs", label: "FAQs" },
                { href: "/support", label: "Support" },
              ],
            },
            {
              title: "Account",
              links: [
                { href: "/sign-in", label: "Sign in" },
                { href: "/sign-up", label: "Sign up" },
              ],
            },
            {
              title: "Legal",
              links: [
                { href: "/privacy", label: "Privacy Policy" },
                { href: "/terms", label: "Terms of Service" },
              ],
            },
          ].map((col) => (
            <div key={col.title}>
              <h3 className="text-muted font-display text-xs font-semibold uppercase tracking-widest">
                {col.title}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-muted transition hover:text-brand-600 dark:hover:text-brand-400"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-subtle text-muted border-t py-6 text-center text-xs">
        © {new Date().getFullYear()} Inbox Lenz. All rights reserved.
      </div>
    </footer>
  );
}
