import { HeroAnimation } from "@/components/HeroAnimation";
import { PricingCards } from "@/components/PricingCards";
import data from "@/data/landing.json";
import Link from "next/link";
import type { IconType } from "react-icons";
import { BiCommentEdit, BiSearchAlt, BiSolidBolt, BiTask } from "react-icons/bi";
import { FiArrowRight, FiCheck } from "react-icons/fi";
import {
  HiOutlineChartBar,
  HiOutlineClock,
  HiOutlineExclamationTriangle,
  HiOutlineInboxArrowDown,
} from "react-icons/hi2";
import { RiSparklingFill } from "react-icons/ri";
import {
  TbCalendarTime,
  TbClipboardList,
  TbCoins,
  TbHeartHandshake,
  TbReportAnalytics,
  TbUserSearch,
} from "react-icons/tb";

const iconMap: Record<string, IconType> = {
  HiOutlineInboxArrowDown,
  HiOutlineClock,
  HiOutlineExclamationTriangle,
  HiOutlineChartBar,
  TbUserSearch,
  TbClipboardList,
  TbHeartHandshake,
  TbCoins,
  TbCalendarTime,
  TbReportAnalytics,
  BiSolidBolt,
  BiTask,
  BiCommentEdit,
  BiSearchAlt,
};

export default function ProductPage() {
  return (
    <>
      <section className="border-subtle relative overflow-hidden border-b bg-white dark:bg-zinc-950">
        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[5fr_7fr] lg:gap-12 lg:py-16">
          <div>
            <div
              className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-brand-200/60 bg-brand-50 px-4 py-1.5 dark:border-brand-500/30 dark:bg-brand-950/50"
              style={{ animationDelay: "0ms" }}
            >
              <RiSparklingFill className="h-3.5 w-3.5 text-brand-500" />
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700 dark:text-brand-300">
                Chrome Extension · Gmail &amp; Outlook
              </span>
            </div>

            <h1
              className="mt-6 animate-fade-up font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl"
              style={{ animationDelay: "80ms" }}
            >
              Stop drowning in email.{" "}
              <span className="bg-gradient-to-r from-brand-600 via-blue-500 to-cyan-400 bg-clip-text text-transparent dark:from-brand-400 dark:via-blue-400 dark:to-cyan-300">
                Start getting things done.
              </span>
            </h1>

            <p
              className="mt-5 animate-fade-up font-display text-xl font-bold tracking-tight text-gray-800 dark:text-zinc-100 sm:text-2xl"
              style={{ animationDelay: "140ms" }}
            >
              Understand any email thread in{" "}
              <span className="relative inline-block">
                <span className="relative z-10 bg-gradient-to-r from-brand-600 to-cyan-500 bg-clip-text text-transparent dark:from-brand-400 dark:to-cyan-300">
                  under 30 seconds.
                </span>
                <span className="absolute -bottom-1 left-0 right-0 z-0 h-2.5 rounded bg-brand-100/70 dark:bg-brand-900/50" />
              </span>
            </p>

            <p
              className="text-muted mt-5 animate-fade-up text-base leading-relaxed sm:text-lg"
              style={{ animationDelay: "220ms" }}
            >
              Inbox Lenz reads your email threads so you do not have to. You get a clear
              summary, a list of tasks, any deadlines, and a reply draft. All of it right
              inside your inbox.
            </p>

            <div
              className="mt-8 flex animate-fade-up flex-wrap items-center gap-4"
              style={{ animationDelay: "300ms" }}
            >
              <Link
                href="/sign-up"
                className="btn-primary group inline-flex items-center gap-2 !px-7 !py-3.5 text-base"
              >
                Start free, 15 summaries a week
                <FiArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="https://chromewebstore.google.com/search/inboxlenz"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary !px-7 !py-3.5 text-base"
              >
                Download Extension
              </Link>
            </div>

            <div
              className="mt-8 flex animate-fade-up flex-wrap items-center gap-5"
              style={{ animationDelay: "380ms" }}
            >
              {data.trustBadges.map((t) => (
                <span key={t} className="text-muted flex items-center gap-2 text-sm">
                  <FiCheck className="h-3.5 w-3.5 text-brand-500" /> {t}
                </span>
              ))}
            </div>
          </div>

          <div
            className="hidden w-full animate-fade-up lg:block"
            style={{ animationDelay: "200ms" }}
          >
            <HeroAnimation />
          </div>
        </div>
      </section>

      {/* <section className="border-subtle border-b bg-white dark:bg-zinc-950">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {data.socialStats.map((s) => (
              <div key={s.label} className="text-center">
                <p className="font-display text-3xl font-bold text-brand-600 dark:text-brand-400 sm:text-4xl">
                  {s.value}
                </p>
                <p className="text-muted mt-2 text-sm">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section> */}

      <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600 dark:text-brand-400">
            The Problem
          </p>
          <h2 className="mt-4 font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Why professionals lose hours every single day
          </h2>
          <p className="text-muted mt-5 text-lg leading-relaxed">
            Email was supposed to make work easier. For a lot of people, especially busy
            professionals, it became the opposite. The volume keeps growing and the useful
            stuff keeps getting buried.
          </p>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {data.painPoints.map((item) => {
            const Icon = iconMap[item.icon];
            return (
              <div
                key={item.title}
                className="card group relative overflow-hidden p-7 transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lg dark:hover:border-brand-500/40"
              >
                <div className="dark:bg-brand-500/8 pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-brand-400/10 blur-2xl transition-all group-hover:bg-brand-400/20" />
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="mt-5 font-display text-4xl font-extrabold text-brand-600 dark:text-brand-400">
                  {item.stat}
                </div>
                <p className="text-muted mt-0.5 text-xs font-medium uppercase tracking-wider">
                  {item.statLabel}
                </p>
                <h3 className="mt-4 font-display text-base font-bold">{item.title}</h3>
                <p className="text-muted mt-2 text-sm leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="border-subtle border-y bg-gradient-to-b from-brand-50/40 to-transparent py-24 dark:from-brand-950/20 dark:to-transparent">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600 dark:text-brand-400">
              Built for Professionals
            </p>
            <h2 className="mt-4 font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Supercharge your daily workflows
            </h2>
            <p className="text-muted mx-auto mt-5 max-w-xl text-lg leading-relaxed">
              Whether you are managing clients, projects, or research, Inbox Lenz handles
              the reading so you can focus on execution.
            </p>
          </div>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {data.usecases.map((item) => {
              const Icon = iconMap[item.icon];
              return (
                <div
                  key={item.title}
                  className="card group p-7 transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lg dark:hover:border-brand-500/40"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-semibold">
                    {item.title}
                  </h3>
                  <p className="text-muted mt-3 text-sm leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-14 overflow-hidden rounded-3xl bg-gradient-to-r from-brand-600 to-blue-500 p-px shadow-glow">
            <div className="flex flex-col items-center gap-6 rounded-3xl bg-gradient-to-r from-brand-600 to-blue-500 px-8 py-12 text-center text-white sm:flex-row sm:text-left md:px-14">
              <div className="flex-1">
                <p className="text-sm font-semibold uppercase tracking-widest opacity-80">
                  Professionals Love Inbox Lenz
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
                  Save hours of email time every single day
                </h3>
                <p className="mt-3 max-w-lg text-base opacity-85">
                  Users report spending up to 70% less time in their inbox. Get real hours
                  back every week for work that actually matters.
                </p>
              </div>
              <div className="shrink-0">
                <a
                  href="https://chromewebstore.google.com/search/inboxlenz"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-bold text-brand-700 shadow-md transition hover:bg-brand-50 hover:shadow-lg active:scale-[0.98]"
                >
                  Try it free
                  <FiArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600 dark:text-brand-400">
            Features
          </p>
          <h2 className="mt-4 font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Everything you need to master your inbox
          </h2>
          <p className="text-muted mt-5 text-lg leading-relaxed">
            A summary is a start. Inbox Lenz also gives you the tasks, the deadlines, the
            conflicts, and a reply draft. Everything you need to move forward quickly.
          </p>
        </div>

        <div className="mt-16 grid gap-8 sm:grid-cols-2">
          {data.features.map((item, i) => {
            const Icon = iconMap[item.icon];
            return (
              <div
                key={item.title}
                className="card group relative overflow-hidden p-8 transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-xl dark:hover:border-brand-500/40"
              >
                <span className="pointer-events-none absolute -bottom-4 -right-3 font-display text-[8rem] font-extrabold leading-none text-brand-100 transition-opacity group-hover:opacity-60 dark:text-brand-950">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="relative flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white shadow-md shadow-brand-600/25 dark:bg-brand-500">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="inline-flex items-center rounded-full bg-brand-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                    {item.badge}
                  </span>
                </div>
                <h3 className="relative mt-5 font-display text-2xl font-bold">
                  {item.title}
                </h3>
                <p className="text-muted relative mt-3 text-base leading-relaxed">
                  {item.desc}
                </p>
                <p className="relative mt-4 text-xs font-medium text-brand-600 dark:text-brand-400">
                  {item.detail}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section
        id="how-it-works"
        className="border-subtle border-y bg-gray-50/60 py-24 dark:bg-zinc-900/30"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600 dark:text-brand-400">
              How It Works
            </p>
            <h2 className="mt-4 font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Up and running in 60 seconds
            </h2>
            <p className="text-muted mt-5 text-lg">
              No IT ticket. No lengthy setup. Install the extension and you are ready to
              go in under a minute.
            </p>
          </div>

          <div className="relative mt-16 grid gap-8 sm:grid-cols-3">
            <div className="border-subtle absolute left-1/2 top-12 hidden h-px w-2/3 -translate-x-1/2 border-t border-dashed sm:block" />
            {data.howItWorks.map((step) => (
              <div key={step.step} className="card relative p-8 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 font-display text-xl font-extrabold text-white shadow-md shadow-brand-600/25 dark:bg-brand-500">
                  {step.step}
                </span>
                <h3 className="mt-6 font-display text-lg font-bold">{step.title}</h3>
                <p className="text-muted mt-3 text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 
      <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600 dark:text-brand-400">
            What People Say
          </p>
          <h2 className="mt-4 font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Trusted by teams that move fast
          </h2>
        </div>

        <div className="mt-14 grid gap-8 sm:grid-cols-3">
          {data.testimonials.map((t) => (
            <div
              key={t.name}
              className="card flex flex-col p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="flex gap-0.5 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} className="text-sm">
                    ★
                  </span>
                ))}
              </div>
              <blockquote className="text-muted mt-5 flex-1 text-sm leading-relaxed">
                &ldquo;{t.quote}&rdquo;
              </blockquote>
              <div className="mt-7 flex items-center gap-3">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${t.color} text-xs font-bold text-white`}
                >
                  {t.avatar}
                </span>
                <div>
                  <p className="text-sm font-semibold">{t.name}</p>
                  <p className="text-muted text-xs">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
      */}

      <section className="border-subtle border-t bg-gray-50/50 py-24 dark:bg-zinc-900/30">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600 dark:text-brand-400">
              Pricing
            </p>
            <h2 className="mt-4 font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Simple, transparent pricing
            </h2>
            <p className="text-muted mx-auto mt-4 max-w-xl text-lg">
              Start free. Upgrade when you need unlimited summaries and team-wide
              productivity gains.
            </p>
          </div>
          <div className="mt-14">
            <PricingCards />
          </div>
        </div>
      </section>

      <section className="border-subtle border-t py-28">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 className="font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Your inbox is waiting.{" "}
            <span className="bg-gradient-to-r from-brand-600 via-blue-500 to-cyan-400 bg-clip-text text-transparent dark:from-brand-400 dark:via-blue-400 dark:to-cyan-300">
              Take it back.
            </span>
          </h2>
          <p className="text-muted mx-auto mt-6 max-w-xl text-lg leading-relaxed">
            Thousands of professionals have already cut their email time significantly.
            Give it a try for free. No credit card needed.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              href="/sign-up"
              className="btn-primary group inline-flex items-center gap-2 !px-8 !py-4 text-base"
            >
              Get started, it&apos;s free
              <FiArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link href="/faqs" className="btn-secondary !px-8 !py-4 text-base">
              Read the FAQs
            </Link>
          </div>
          <p className="text-muted mt-6 text-sm">
            Works with Gmail &amp; Outlook · Chrome Extension · Takes 60 seconds to set up
          </p>
        </div>
      </section>
    </>
  );
}
