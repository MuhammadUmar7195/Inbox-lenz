"use client";

import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

function navLinkClass(active: boolean) {
  return active
    ? "text-brand-600 dark:text-brand-400"
    : "text-muted hover:text-gray-900 dark:hover:text-zinc-100";
}

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="border-subtle sticky top-0 z-50 border-b bg-white/75 backdrop-blur-xl dark:bg-zinc-950/75">
      <nav className="mx-auto grid h-16 max-w-7xl grid-cols-3 items-center px-4 sm:px-6">
        {/* ── LEFT: Logo ── */}
        <div className="flex items-center">
          <Logo />
        </div>

        {/* ── CENTER: Nav links ── */}
        <div className="hidden items-center justify-center gap-8 md:flex">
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
          <Link
            href="/#how-it-works"
            className={`text-sm font-medium transition ${navLinkClass(false)}`}
          >
            How it works
          </Link>
          <Link
            href="/faqs"
            className={`text-sm font-medium transition ${navLinkClass(pathname === "/faqs")}`}
          >
            FAQs
          </Link>
          <Link
            href="/support"
            className={`text-sm font-medium transition ${navLinkClass(pathname === "/support")}`}
          >
            Support
          </Link>
        </div>

        {/* ── RIGHT: Theme toggle + Auth ── */}
        <div className="flex items-center justify-end gap-2 sm:gap-2.5">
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
        <Link
          href="/#how-it-works"
          className={`whitespace-nowrap text-xs font-medium ${navLinkClass(false)}`}
        >
          How it works
        </Link>
        <Link
          href="/faqs"
          className={`whitespace-nowrap text-xs font-medium ${navLinkClass(pathname === "/faqs")}`}
        >
          FAQs
        </Link>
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
