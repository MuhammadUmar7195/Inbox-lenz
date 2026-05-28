import type { ThreadInsight } from "@inbox-lenz/shared";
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
  return (
    <div className="inbox-lenz-panel font-sans text-sm text-gray-900">
      <header className="flex items-center justify-between border-b border-brand-100 bg-brand-50 px-4 py-3">
        <div className="flex items-center gap-2">
          <img src={logoUrl} alt="" className="h-8 w-8 rounded-lg shadow-sm" />
          <div>
            <h2 className="text-base font-semibold leading-tight text-brand-700">
              Inbox Lenz
            </h2>
            <p className="text-[10px] font-medium uppercase tracking-wider text-gray-500">
              {cached ? "Cached" : "Live insight"}
              {loading ? " · Updating…" : ""}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="rounded-md bg-white px-2 py-1 text-xs font-medium text-brand-600 shadow-sm ring-1 ring-brand-100 hover:bg-brand-50 disabled:opacity-50"
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-2 py-1 text-xs text-gray-500 hover:bg-gray-100"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
      </header>

      {error && (
        <div className="mx-4 mt-3 rounded-md bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      <div className="max-h-[70vh] space-y-4 overflow-y-auto px-4 py-3">
        <section>
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
            Thread TLDR
          </h3>
          <p className="leading-relaxed text-gray-800">{insight.tldr}</p>
        </section>

        {insight.actionItems.length > 0 && (
          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
              Action items
            </h3>
            <ul className="space-y-2">
              {insight.actionItems.map((item, i) => (
                <li
                  key={i}
                  className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-2"
                >
                  <p className="font-medium">{item.description}</p>
                  <p className="mt-1 text-xs text-gray-500">
                    {item.owner ? `Owner: ${item.owner}` : "Owner: unassigned"}
                    {item.deadline ? ` · Due: ${item.deadline}` : ""}
                    {` · ${item.status}`}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {(insight.owners.length > 0 || insight.deadlines.length > 0) && (
          <section className="grid grid-cols-2 gap-3">
            {insight.owners.length > 0 && (
              <div>
                <h3 className="mb-1 text-xs font-semibold uppercase text-gray-500">
                  Owners
                </h3>
                <p className="text-gray-700">{insight.owners.join(", ")}</p>
              </div>
            )}
            {insight.deadlines.length > 0 && (
              <div>
                <h3 className="mb-1 text-xs font-semibold uppercase text-gray-500">
                  Deadlines
                </h3>
                <p className="text-gray-700">{insight.deadlines.join(", ")}</p>
              </div>
            )}
          </section>
        )}

        {insight.contradictions.length > 0 && (
          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase text-amber-600">
              Contradictions
            </h3>
            {insight.contradictions.map((c, i) => (
              <div
                key={i}
                className="mb-2 rounded-lg border border-amber-100 bg-amber-50 px-3 py-2 text-amber-900"
              >
                <p>{c.summary}</p>
              </div>
            ))}
          </section>
        )}

        {insight.unresolvedQuestions.length > 0 && (
          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase text-gray-500">
              Unresolved questions
            </h3>
            <ul className="list-disc space-y-1 pl-5 text-gray-700">
              {insight.unresolvedQuestions.map((q, i) => (
                <li key={i}>{q}</li>
              ))}
            </ul>
          </section>
        )}

        {insight.historicalContext && (
          <section>
            <h3 className="mb-1 text-xs font-semibold uppercase text-gray-500">
              Historical context
            </h3>
            <p className="text-gray-700">{insight.historicalContext}</p>
          </section>
        )}

        {insight.replyDrafts.length > 0 && (
          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase text-gray-500">
              Smart reply drafts
            </h3>
            <div className="space-y-2">
              {insight.replyDrafts.map((draft, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-brand-100 bg-white p-3 shadow-sm"
                >
                  <p className="mb-2 text-gray-800">{draft}</p>
                  <button
                    type="button"
                    onClick={() => onCopyReply(draft)}
                    className="text-xs font-medium text-brand-600 hover:text-brand-700"
                  >
                    Copy to clipboard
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
