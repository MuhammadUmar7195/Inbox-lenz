import type { ThreadInsight } from "@inbox-lenz/shared";
import { useState } from "react";
import logoUrl from "url:../../assets/icon.png";

type Props = {
  insight: ThreadInsight;
  cached: boolean;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onCopyReply: (text: string) => void;
  onClose: () => void;
};

export function InsightPanel({
  insight,
  cached,
  loading,
  error,
  onRefresh,
  onCopyReply,
  onClose,
}: Props) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopy = (text: string, index: number) => {
    onCopyReply(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="inbox-lenz-panel flex h-full min-h-0 flex-col bg-white text-sm text-zinc-900">
      {/* ── HEADER ── */}
      <header className="flex shrink-0 items-center justify-between border-b border-zinc-100/80 bg-zinc-50/50 px-5 py-4">
        <div className="flex items-center gap-3">
          <img
            src={logoUrl}
            alt=""
            className="h-8 w-8 rounded-xl shadow-sm ring-1 ring-zinc-200"
          />
          <div>
            <h2 className="font-heading text-sm font-bold leading-tight text-zinc-900">
              Inbox Lenz
            </h2>
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
              Insights{loading ? " · Updating…" : ""}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-semibold text-brand-600 shadow-sm transition hover:bg-zinc-50 disabled:opacity-50"
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600"
            aria-label="Close"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      </header>

      {error && (
        <div className="mx-5 mt-4 shrink-0 rounded-xl border border-red-100 bg-red-50/80 px-4 py-3 text-xs leading-relaxed text-red-700">
          {error.split(/(https?:\/\/[^\s]+)/g).map((part, i) =>
            part.match(/^https?:\/\//) ? (
              <a
                key={i}
                href={part}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-red-900"
              >
                {part}
              </a>
            ) : (
              part
            ),
          )}
        </div>
      )}

      {/* ── PANEL CONTENTS ── */}
      <div className="custom-scrollbar min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-4">
        {/* TLDR */}
        <section>
          <h3 className="mb-2 text-[10px] font-extrabold uppercase tracking-[0.15em] text-brand-600">
            Thread TLDR
          </h3>
          <p className="text-sm font-medium leading-relaxed text-zinc-700">
            {insight.tldr}
          </p>
        </section>

        {/* Action Items */}
        {insight.actionItems.length > 0 && (
          <section>
            <h3 className="mb-2.5 text-[10px] font-extrabold uppercase tracking-[0.15em] text-brand-600">
              Action items
            </h3>
            <ul className="space-y-2.5">
              {insight.actionItems.map((item, i) => (
                <li
                  key={i}
                  className="flex flex-col gap-1.5 rounded-xl border border-zinc-100 bg-zinc-50/60 p-3.5 shadow-sm transition-all hover:border-zinc-200/80"
                >
                  <p className="font-semibold leading-snug text-zinc-900">
                    {item.description}
                  </p>
                  <div className="mt-0.5 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100/50 pt-2 text-[11px] font-medium text-zinc-500">
                    <span>
                      {item.owner ? `Owner: ${item.owner}` : "Owner: unassigned"}
                      {item.deadline ? ` · Due: ${item.deadline}` : ""}
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                        item.status === "done"
                          ? "border border-green-100 bg-green-50 text-green-700"
                          : item.status === "blocked"
                            ? "border border-red-100 bg-red-50 text-red-700"
                            : "border border-zinc-200 bg-zinc-100 text-zinc-600"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Owners & Deadlines */}
        {(insight.owners.length > 0 || insight.deadlines.length > 0) && (
          <section className="grid grid-cols-2 gap-3.5">
            {insight.owners.length > 0 && (
              <div className="rounded-xl border border-zinc-100 bg-zinc-50/40 p-3.5">
                <h4 className="mb-1 text-[10px] font-extrabold uppercase tracking-wider text-zinc-400">
                  Owners
                </h4>
                <p
                  className="truncate text-xs font-semibold text-zinc-700"
                  title={insight.owners.join(", ")}
                >
                  {insight.owners.join(", ")}
                </p>
              </div>
            )}
            {insight.deadlines.length > 0 && (
              <div className="rounded-xl border border-zinc-100 bg-zinc-50/40 p-3.5">
                <h4 className="mb-1 text-[10px] font-extrabold uppercase tracking-wider text-zinc-400">
                  Deadlines
                </h4>
                <p
                  className="truncate text-xs font-semibold text-zinc-700"
                  title={insight.deadlines.join(", ")}
                >
                  {insight.deadlines.join(", ")}
                </p>
              </div>
            )}
          </section>
        )}

        {/* Contradictions */}
        {insight.contradictions.length > 0 && (
          <section>
            <h3 className="mb-2 text-[10px] font-extrabold uppercase tracking-[0.15em] text-amber-700">
              Contradictions
            </h3>
            {insight.contradictions.map((c, i) => (
              <div
                key={i}
                className="mb-2.5 flex items-start gap-2 rounded-xl border border-amber-100 bg-amber-50/40 p-3.5 text-amber-900 shadow-sm"
              >
                <svg
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
                <p className="text-xs font-semibold leading-relaxed">{c.summary}</p>
              </div>
            ))}
          </section>
        )}

        {/* Unresolved Questions */}
        {insight.unresolvedQuestions.length > 0 && (
          <section>
            <h3 className="mb-2 text-[10px] font-extrabold uppercase tracking-[0.15em] text-brand-600">
              Unresolved questions
            </h3>
            <ul className="space-y-1.5 pl-1.5 text-zinc-700">
              {insight.unresolvedQuestions.map((q, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-xs font-semibold leading-relaxed"
                >
                  <span className="select-none font-bold text-brand-500">•</span>
                  <span>{q}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Historical Context */}
        {insight.historicalContext && (
          <section>
            <h3 className="mb-1 text-[10px] font-extrabold uppercase tracking-[0.15em] text-brand-600">
              Historical context
            </h3>
            <p className="text-xs font-semibold leading-relaxed text-zinc-600">
              {insight.historicalContext}
            </p>
          </section>
        )}

        {/* Smart Reply Drafts */}
        {insight.replyDrafts.length > 0 && (
          <section className="pt-1.5">
            <h3 className="mb-2.5 text-[10px] font-extrabold uppercase tracking-[0.15em] text-brand-600">
              Smart reply drafts
            </h3>
            <div className="space-y-3">
              {insight.replyDrafts.map((draft, i) => (
                <div
                  key={i}
                  className="relative overflow-hidden rounded-2xl border border-zinc-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="rounded border border-brand-100/50 bg-brand-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-brand-700">
                      {draft.label}
                    </span>
                    {draft.isBest && (
                      <span className="flex items-center gap-1 rounded border border-amber-100/50 bg-amber-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-700">
                        ⭐ Recommended
                      </span>
                    )}
                  </div>
                  <p className="mb-3.5 text-xs font-semibold leading-relaxed text-zinc-700">
                    {draft.text}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleCopy(draft.text, i)}
                    className="flex items-center gap-1.5 text-xs font-bold text-brand-600 transition-colors hover:text-brand-700"
                  >
                    {copiedIndex === i ? (
                      <>
                        <svg
                          className="h-4 w-4 text-green-600"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2.5}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        <span className="font-semibold text-green-600">Copied!</span>
                      </>
                    ) : (
                      <>
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"
                          />
                        </svg>
                        <span>Copy draft</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
