"use client";

import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

function navLinkClass(active: boolean) {
  return active
    ? "text-brand-600 dark:text-brand-400"
    : "text-muted hover:text-gray-900 dark:hover:text-zinc-100";
}

export function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  // Close menu when route changes
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  return (
    <header className="border-subtle sticky top-0 z-50 border-b bg-white/75 backdrop-blur-xl dark:bg-zinc-950/75">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 md:grid md:grid-cols-3">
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
              className="text-muted hidden rounded-xl px-3 py-2 text-sm font-medium transition hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 md:inline-block"
            >
              Sign in
            </Link>
            <Link
              href="/sign-up"
              className="btn-primary hidden !rounded-xl !px-4 !py-2 text-sm md:inline-flex"
            >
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

          {/* Mobile Sheet/Drawer Trigger */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <button
                className="group relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200/80 bg-white/80 text-gray-600 shadow-sm backdrop-blur transition hover:border-brand-200 hover:text-brand-600 dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-zinc-300 dark:hover:border-brand-500/50 dark:hover:text-brand-300 md:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="flex flex-col">
              {/* Drawer Header Logo */}
              <div className="flex items-center border-b border-zinc-100 pb-4 dark:border-zinc-800/60">
                <Logo />
              </div>

              {/* Navigation links inside drawer */}
              <div className="mt-6 flex flex-col gap-1.5">
                <SheetClose asChild>
                  <Link
                    href="/"
                    className={`rounded-lg px-3 py-2 text-sm font-medium transition ${navLinkClass(pathname === "/")}`}
                  >
                    Product
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link
                    href="/pricing"
                    className={`rounded-lg px-3 py-2 text-sm font-medium transition ${navLinkClass(pathname === "/pricing")}`}
                  >
                    Pricing
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link
                    href="/#how-it-works"
                    className={`rounded-lg px-3 py-2 text-sm font-medium transition ${navLinkClass(false)}`}
                  >
                    How it works
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link
                    href="/faqs"
                    className={`rounded-lg px-3 py-2 text-sm font-medium transition ${navLinkClass(pathname === "/faqs")}`}
                  >
                    FAQs
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link
                    href="/support"
                    className={`rounded-lg px-3 py-2 text-sm font-medium transition ${navLinkClass(pathname === "/support")}`}
                  >
                    Support
                  </Link>
                </SheetClose>
              </div>

              {/* Footer Actions inside drawer */}
              <div className="mt-auto flex flex-col gap-3 border-t border-zinc-100 pt-6 dark:border-zinc-800/60">
                <SignedIn>
                  <SheetClose asChild>
                    <Link
                      href="/connect-extension"
                      className="flex justify-center rounded-xl border border-brand-200 bg-brand-50/50 px-4 py-2.5 text-center text-xs font-semibold text-brand-700 transition hover:bg-brand-50 hover:text-brand-800 dark:border-brand-500/30 dark:bg-brand-950/40 dark:text-brand-300 dark:hover:bg-brand-950/60"
                    >
                      Connect Extension
                    </Link>
                  </SheetClose>
                </SignedIn>
                <SignedOut>
                  <SheetClose asChild>
                    <Link
                      href="/sign-in"
                      className="flex justify-center rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-center text-xs font-medium text-gray-700 transition hover:bg-gray-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    >
                      Sign in
                    </Link>
                  </SheetClose>
                  <SheetClose asChild>
                    <Link
                      href="/sign-up"
                      className="btn-primary !rounded-xl !px-4 !py-2.5 text-center text-xs font-medium"
                    >
                      Sign up
                    </Link>
                  </SheetClose>
                </SignedOut>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
