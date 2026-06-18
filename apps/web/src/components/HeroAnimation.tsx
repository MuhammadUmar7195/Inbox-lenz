"use client";

import {
  HiOutlineCheckCircle,
  HiOutlineClock,
  HiOutlineSparkles,
  HiOutlineUser,
} from "react-icons/hi2";
import { TbBolt, TbListCheck, TbMailFilled, TbSend } from "react-icons/tb";

export function HeroAnimation() {
  return (
    <div className="hero-anim-root pointer-events-none w-full select-none">
      {/* ── outer glow ring ── */}
      <div className="hero-anim-glow" />

      {/* ── main card ── */}
      <div className="hero-anim-card">
        {/* titlebar */}
        <div className="hero-anim-titlebar">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
          </div>
          <div className="flex items-center gap-1.5">
            <TbMailFilled className="h-3.5 w-3.5 text-brand-400" />
            <span className="text-[11px] font-semibold text-zinc-400 dark:text-zinc-500">
              Project Deadline — Q2 Review
            </span>
          </div>
          <span className="rounded-md bg-brand-600/20 px-2 py-0.5 text-[10px] font-bold text-brand-400">
            24 replies
          </span>
        </div>

        {/* ── email thread ── */}
        <div className="hero-anim-thread">
          {/* email 1 */}
          <div className="hero-anim-email anim-email-1">
            <div className="hero-anim-avatar bg-violet-500">SL</div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-200">
                  Sarah L.
                </span>
                <span className="text-[10px] text-zinc-400">9:14 AM</span>
              </div>
              <p className="mt-0.5 text-[10px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                Team, the Q2 review deadline has moved to Friday 5 PM. All reports must be
                submitted by then…
              </p>
            </div>
          </div>

          {/* email 2 */}
          <div className="hero-anim-email anim-email-2">
            <div className="hero-anim-avatar bg-blue-500">MK</div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-200">
                  Mike K.
                </span>
                <span className="text-[10px] text-zinc-400">9:31 AM</span>
              </div>
              <p className="mt-0.5 text-[10px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                Wait — I thought the deadline was next Monday? Can someone confirm? I need
                to re-schedule my team…
              </p>
            </div>
          </div>

          {/* email 3 — contradiction badge */}
          <div className="hero-anim-email anim-email-3">
            <div className="hero-anim-avatar bg-emerald-500">PR</div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-200">
                  Priya R.
                </span>
                <span className="text-[10px] text-zinc-400">10:02 AM</span>
              </div>
              <p className="mt-0.5 text-[10px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                The original deck said Monday, but the calendar invite says Friday. HR
                already blocked Friday for interviews.
              </p>
              <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-bold text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                ⚠ Conflicting dates detected
              </span>
            </div>
          </div>

          {/* new email arriving */}
          <div className="hero-anim-email anim-email-4 border-l-2 border-brand-500">
            <div className="hero-anim-avatar bg-rose-500">JT</div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-200">
                  James T.
                </span>
                <span className="rounded-full bg-brand-600 px-1.5 py-0.5 text-[8px] font-bold text-white">
                  NEW
                </span>
              </div>
              <p className="mt-0.5 text-[10px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                Confirming Friday 5 PM. @all — submit reports to Sarah by EOD Thursday to
                allow review time.
              </p>
            </div>
          </div>
        </div>

        {/* ── AI processing bar ── */}
        <div className="hero-anim-ai-bar anim-ai-bar">
          <TbBolt className="h-3.5 w-3.5 text-brand-400" />
          <span className="text-[11px] font-semibold text-brand-400">
            Inbox Lenz — Summarizing thread…
          </span>
          <div className="hero-anim-dots">
            <span />
            <span />
            <span />
          </div>
        </div>

        {/* ── summary card ── */}
        <div className="hero-anim-summary anim-summary">
          {/* header */}
          <div className="flex items-center gap-2 border-b border-brand-200/30 pb-3 dark:border-brand-800/40">
            <HiOutlineSparkles className="h-4 w-4 text-brand-500" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              AI Summary
            </span>
            <span className="ml-auto rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
              ✓ Done
            </span>
          </div>

          {/* tldr */}
          <p className="mt-3 text-[11px] leading-relaxed text-zinc-600 dark:text-zinc-300">
            <span className="font-semibold text-zinc-800 dark:text-zinc-100">TLDR: </span>
            Q2 review deadline is{" "}
            <span className="font-semibold text-brand-600 dark:text-brand-400">
              Friday 5 PM
            </span>
            . Submit reports to Sarah by Thursday EOD. Conflicting date in original deck —
            resolved.
          </p>

          {/* action items */}
          <div className="mt-3 space-y-2">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <TbListCheck className="h-3.5 w-3.5" /> Action Items
            </div>
            {[
              {
                icon: HiOutlineUser,
                owner: "All",
                task: "Submit reports to Sarah by Thu EOD",
                done: false,
              },
              {
                icon: HiOutlineClock,
                owner: "Sarah",
                task: "Review submissions — Fri morning",
                done: false,
              },
              {
                icon: HiOutlineCheckCircle,
                owner: "James",
                task: "Confirmed deadline: Friday 5 PM",
                done: true,
              },
            ].map(({ icon: Icon, owner, task, done }) => (
              <div key={task} className="flex items-start gap-2">
                <span
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[8px] ${done ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300" : "bg-brand-100 text-brand-600 dark:bg-brand-950 dark:text-brand-300"}`}
                >
                  <Icon className="h-2.5 w-2.5" />
                </span>
                <span className="text-[10px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  <span className="font-semibold text-zinc-700 dark:text-zinc-200">
                    {owner}:
                  </span>{" "}
                  {task}
                </span>
              </div>
            ))}
          </div>

          {/* reply draft button */}
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-brand-200/50 bg-brand-50/60 px-3 py-2 dark:border-brand-800/40 dark:bg-brand-950/40">
            <TbSend className="h-3.5 w-3.5 text-brand-500" />
            <span className="text-[10px] font-semibold text-brand-600 dark:text-brand-400">
              Smart Reply Draft ready — click to review
            </span>
            <span className="ml-auto text-[9px] text-brand-400">→</span>
          </div>
        </div>
      </div>

      {/* ── floating badge — time saved ── */}
      <div className="hero-anim-badge anim-badge">
        <HiOutlineClock className="h-4 w-4 text-brand-500" />
        <div>
          <p className="text-[11px] font-bold text-zinc-800 dark:text-zinc-100">
            28 seconds
          </p>
          <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
            vs 12 min reading
          </p>
        </div>
      </div>

      <style jsx>{`
        /* ── Root ─────────────────────────────────── */
        .hero-anim-root {
          position: relative;
          width: 100%;
        }

        /* ── Glow ─────────────────────────────────── */
        .hero-anim-glow {
          position: absolute;
          inset: -40px;
          border-radius: 40px;
          background: radial-gradient(
            ellipse 80% 60% at 60% 40%,
            rgb(37 99 235 / 0.22),
            transparent 70%
          );
          filter: blur(40px);
          z-index: -1;
          animation: glowPulse 4s ease-in-out infinite;
        }
        @keyframes glowPulse {
          0%,
          100% {
            opacity: 0.7;
          }
          50% {
            opacity: 1;
          }
        }

        /* ── Card shell ───────────────────────────── */
        .hero-anim-card {
          position: relative;
          border-radius: 20px;
          overflow: hidden;
          border: 1px solid rgb(226 232 240 / 0.8);
          background: rgba(255, 255, 255, 0.97);
          box-shadow:
            0 4px 6px -1px rgb(0 0 0 / 0.06),
            0 24px 48px -8px rgb(37 99 235 / 0.12),
            0 0 0 1px rgb(255 255 255 / 0.8) inset;
          animation: cardFloat 6s ease-in-out infinite;
          will-change: transform;
          transform: translateZ(0);
          -webkit-font-smoothing: antialiased;
        }
        :global(.dark) .hero-anim-card {
          border-color: rgb(39 39 42 / 0.9);
          background: rgba(18, 18, 22, 0.98);
          box-shadow:
            0 4px 6px -1px rgb(0 0 0 / 0.4),
            0 24px 48px -8px rgb(37 99 235 / 0.2),
            0 0 0 1px rgb(255 255 255 / 0.04) inset;
        }
        @keyframes cardFloat {
          0%,
          100% {
            transform: translateY(0px) translateZ(0);
          }
          33% {
            transform: translateY(-6px) translateZ(0);
          }
          66% {
            transform: translateY(-3px) translateZ(0);
          }
        }

        /* ── Titlebar ─────────────────────────────── */
        .hero-anim-titlebar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 10px 14px;
          border-bottom: 1px solid rgb(226 232 240 / 0.6);
          background: rgb(249 250 251 / 0.8);
        }
        :global(.dark) .hero-anim-titlebar {
          border-color: rgb(39 39 42 / 0.6);
          background: rgb(9 9 11 / 0.6);
        }

        /* ── Thread ───────────────────────────────── */
        .hero-anim-thread {
          padding: 12px 14px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          border-bottom: 1px solid rgb(226 232 240 / 0.5);
        }
        :global(.dark) .hero-anim-thread {
          border-color: rgb(39 39 42 / 0.5);
        }

        /* ── Email row ────────────────────────────── */
        .hero-anim-email {
          display: flex;
          gap: 9px;
          padding: 8px 10px;
          border-radius: 12px;
          background: rgb(248 250 252 / 0.7);
          opacity: 0;
          transform: translateY(8px);
        }
        :global(.dark) .hero-anim-email {
          background: rgb(24 24 27 / 0.7);
        }
        .hero-anim-avatar {
          width: 26px;
          height: 26px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 9px;
          font-weight: 700;
          color: white;
          flex-shrink: 0;
        }

        /* ── AI bar ───────────────────────────────── */
        .hero-anim-ai-bar {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          background: linear-gradient(
            90deg,
            rgb(37 99 235 / 0.06) 0%,
            rgb(96 165 250 / 0.04) 100%
          );
          border-bottom: 1px solid rgb(37 99 235 / 0.12);
          opacity: 0;
        }

        /* ── Summary card ─────────────────────────── */
        .hero-anim-summary {
          padding: 14px;
          opacity: 0;
          transform: translateY(6px);
        }

        /* ── Floating badge ───────────────────────── */
        .hero-anim-badge {
          position: absolute;
          bottom: -16px;
          right: -16px;
          display: flex;
          align-items: center;
          gap: 8px;
          border-radius: 14px;
          border: 1px solid rgb(226 232 240 / 0.8);
          background: rgba(255, 255, 255, 0.98);
          padding: 8px 12px;
          box-shadow: 0 8px 24px -4px rgb(0 0 0 / 0.12);
          opacity: 0;
          transform: translateY(8px) scale(0.95) translateZ(0);
          will-change: transform, opacity;
          -webkit-font-smoothing: antialiased;
        }
        :global(.dark) .hero-anim-badge {
          border-color: rgb(39 39 42 / 0.9);
          background: rgba(18, 18, 22, 0.98);
        }

        /* ── Dots loader ──────────────────────────── */
        .hero-anim-dots {
          display: flex;
          gap: 3px;
          margin-left: 4px;
        }
        .hero-anim-dots span {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: rgb(96 165 250);
          animation: dotBounce 1.2s ease-in-out infinite;
        }
        .hero-anim-dots span:nth-child(2) {
          animation-delay: 0.2s;
        }
        .hero-anim-dots span:nth-child(3) {
          animation-delay: 0.4s;
        }
        @keyframes dotBounce {
          0%,
          80%,
          100% {
            transform: scale(0.6);
            opacity: 0.4;
          }
          40% {
            transform: scale(1);
            opacity: 1;
          }
        }

        /* ── Sequenced reveal animations ──────────── */
        .anim-email-1 {
          animation: emailIn 0.5s 0.3s ease-out forwards;
        }
        .anim-email-2 {
          animation: emailIn 0.5s 0.8s ease-out forwards;
        }
        .anim-email-3 {
          animation: emailIn 0.5s 1.3s ease-out forwards;
        }
        .anim-email-4 {
          animation: emailIn 0.5s 1.9s ease-out forwards;
        }
        @keyframes emailIn {
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .anim-ai-bar {
          animation: fadeIn 0.4s 2.6s ease-out forwards;
        }
        @keyframes fadeIn {
          to {
            opacity: 1;
          }
        }

        .anim-summary {
          animation: summaryIn 0.5s 3.4s ease-out forwards;
        }
        @keyframes summaryIn {
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .anim-badge {
          animation: badgeIn 0.5s 3.9s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        @keyframes badgeIn {
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </div>
  );
}
