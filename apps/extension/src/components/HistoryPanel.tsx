import type { HistoryEntry } from "@inbox-lenz/shared";

type Props = {
  items: HistoryEntry[];
  loading: boolean;
};

export function HistoryPanel({ items, loading }: Props) {
  if (loading) {
    return (
      <div className="flex flex-col gap-2 py-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 animate-pulse rounded-lg bg-gray-100" />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="py-8 text-center">
        <p className="text-xs font-medium text-gray-400">
          No history yet. Start by summarizing a thread!
        </p>
      </div>
    );
  }

  return (
    <div className="custom-scrollbar flex flex-1 flex-col gap-2 overflow-y-auto py-2 pr-1">
      {items.map((item) => (
        <div
          key={item.id}
          className="group cursor-default rounded-xl border border-gray-100 bg-white p-3 shadow-sm transition hover:border-brand-200 hover:bg-brand-50/30"
        >
          <div className="flex items-start justify-between gap-2">
            <h4 className="line-clamp-1 flex-1 text-xs font-bold tracking-tight text-black">
              {item.subject}
            </h4>
            <span className="shrink-0 text-[10px] font-medium text-gray-400">
              {new Date(item.createdAt).toLocaleDateString()}
            </span>
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <span className="rounded bg-brand-100/50 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-brand-700">
              {item.provider}
            </span>
            <p className="line-clamp-1 text-[11px] font-medium leading-normal text-gray-500">
              {item.tldr}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
