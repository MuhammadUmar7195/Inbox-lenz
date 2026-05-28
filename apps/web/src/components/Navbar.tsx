"use client";

import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const resourceLinks = [
  { href: "/docs", label: "Documentation" },
  { href: "/faqs", label: "FAQs" },
];

function navLinkClass(active: boolean) {
  return active
    ? "text-brand-600 dark:text-brand-400"
    : "text-muted hover:text-gray-900 dark:hover:text-zinc-100";
}

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="border-subtle sticky top-0 z-50 border-b bg-white/75 backdrop-blur-xl dark:bg-zinc-950/75">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <div className="hidden items-center gap-8 md:flex">
          <Link
            href="/"
            className={`text-sm font-medium transition ${navLinkClass(pathname === "/")}`}
          >
            Product
          </Link>
          <Link
            href="/pricing"
            className={`text-sm font-medium transition ${navLinkClass(pathname === "/pricing")}`}
          >
            Pricing
          </Link>

          <div className="group relative">
            <button
              type="button"
              className="text-muted flex items-center gap-1 text-sm font-medium transition hover:text-gray-900 dark:hover:text-zinc-100"
            >
              Resources
              <svg
                className="h-4 w-4 opacity-70"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
            <div className="invisible absolute left-0 top-full pt-2 opacity-0 transition duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              <div className="border-subtle bg-surface min-w-[200px] overflow-hidden rounded-xl border py-1.5 shadow-card dark:shadow-card-dark">
                {resourceLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="text-muted block px-4 py-2.5 text-sm transition hover:bg-brand-50 hover:text-brand-700 dark:hover:bg-brand-950/60 dark:hover:text-brand-300"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <Link
            href="/support"
            className={`text-sm font-medium transition ${navLinkClass(pathname === "/support")}`}
          >
            Support
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <ThemeToggle />

          <SignedOut>
            <Link
              href="/sign-in"
              className="text-muted hidden rounded-xl px-3 py-2 text-sm font-medium transition hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 sm:inline-block"
            >
              Sign in
            </Link>
            <Link href="/sign-up" className="btn-primary !rounded-xl !px-4 !py-2 text-sm">
              Sign up
            </Link>
          </SignedOut>

          <SignedIn>
            <Link
              href="/connect-extension"
              className="hidden rounded-xl border border-brand-200 bg-brand-50/50 px-3.5 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-50 hover:text-brand-800 dark:border-brand-500/30 dark:bg-brand-950/40 dark:text-brand-300 dark:hover:bg-brand-950/60 sm:inline-block"
            >
              Connect Extension
            </Link>
            <UserButton
              afterSignOutUrl="/"
              appearance={{
                elements: {
                  avatarBox: "h-8 w-8 ring-2 ring-brand-200/50 dark:ring-brand-500/30",
                },
              }}
            />
          </SignedIn>
        </div>
      </nav>

      <div className="border-subtle flex gap-4 overflow-x-auto border-t px-4 py-2 md:hidden">
        <Link
          href="/"
          className={`whitespace-nowrap text-xs font-medium ${navLinkClass(pathname === "/")}`}
        >
          Product
        </Link>
        <Link
          href="/pricing"
          className={`whitespace-nowrap text-xs font-medium ${navLinkClass(pathname === "/pricing")}`}
        >
          Pricing
        </Link>
        {resourceLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`whitespace-nowrap text-xs font-medium ${navLinkClass(pathname === link.href)}`}
          >
            {link.label}
          </Link>
        ))}
        <Link
          href="/support"
          className={`whitespace-nowrap text-xs font-medium ${navLinkClass(pathname === "/support")}`}
        >
          Support
        </Link>
        <Link
          href="/connect-extension"
          className={`whitespace-nowrap text-xs font-medium ${navLinkClass(pathname === "/connect-extension")}`}
        >
          Connect Extension
        </Link>
      </div>
    </header>
  );
}
