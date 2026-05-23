import type { HistoryEntry } from "@inbox-lenz/shared";

type Props = {
  items: HistoryEntry[];
  loading: boolean;
};

export function HistoryPanel({ items, loading }: Props) {
  if (loading) {
    return <p className="text-xs text-gray-500">Loading history…</p>;
  }

  if (items.length === 0) {
    return (
      <p className="text-xs text-gray-500">
        No summarized threads yet. Open an email and click Summarize.
      </p>
    );
  }

  return (
    <ul className="max-h-48 space-y-2 overflow-y-auto">
      {items.map((item) => (
        <li
          key={item.id}
          className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-2"
        >
          <p className="truncate text-xs font-medium text-gray-800">
            {item.subject}
          </p>
          <p className="mt-1 line-clamp-2 text-xs text-gray-600">{item.tldr}</p>
          <p className="mt-1 text-[10px] text-gray-400">
            {item.provider} · {new Date(item.createdAt).toLocaleString()}
          </p>
        </li>
      ))}
    </ul>
  );
}
