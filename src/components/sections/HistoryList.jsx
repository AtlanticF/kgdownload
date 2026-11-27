import { Trash } from '@phosphor-icons/react';

const FALLBACK_COVER = '/assets/images/bg-header.jpg';

export default function HistoryList({ items, onSelect, onClear }) {
  if (!items.length) return null;

  return (
    <section className="mt-14 border-t border-line pt-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold tracking-tight">最近解析</h2>
          <p className="mt-1 text-xs text-muted">保存在当前浏览器本地，最多 20 条</p>
        </div>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs text-muted transition-colors hover:border-accent/50 hover:text-accent"
        >
          <Trash size={13} aria-hidden="true" />
          清空
        </button>
      </div>

      <div className="mt-5 flex gap-3 overflow-x-auto pb-2">
        {items.map((item) => (
          <button
            key={`${item.musicUrl}-${item.savedAt}`}
            type="button"
            onClick={() => onSelect(item)}
            className="flex min-w-[190px] shrink-0 items-center gap-3 rounded-2xl border border-line bg-white/70 p-3 text-left transition-colors hover:border-accent/50"
          >
            <span
              className="h-10 w-10 shrink-0 rounded-full bg-cover bg-center"
              style={{ backgroundImage: `url("${item.cover || FALLBACK_COVER}")` }}
              aria-hidden="true"
            />
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium">{item.name}</span>
              <span className="block truncate text-xs text-muted">{item.singer}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
