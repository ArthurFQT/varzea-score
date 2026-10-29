import type { LucideIcon } from "lucide-react";

export interface TabItem<T extends string> {
  key: T;
  label: string;
  icon?: LucideIcon;
}

interface TabsProps<T extends string> {
  items: TabItem<T>[];
  value: T;
  onChange: (key: T) => void;
  className?: string;
}

export function Tabs<T extends string>({ items, value, onChange, className = "" }: TabsProps<T>) {
  const activeIndex = Math.max(0, items.findIndex((item) => item.key === value));

  return (
    <div
      role="tablist"
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
      className={`relative grid gap-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1.5 ${className}`}
    >
      <div
        aria-hidden="true"
        style={{
          width: `calc(${100 / items.length}% - 0.3rem)`,
          transform: `translateX(${activeIndex * 100}%)`,
        }}
        className="absolute inset-y-1.5 left-1.5 rounded-xl bg-[var(--brand)] shadow-md shadow-black/20 transition-transform duration-300 ease-out"
      />
      {items.map(({ key, label, icon: Icon }) => (
        <button
          key={key}
          type="button"
          role="tab"
          aria-selected={value === key}
          onClick={() => onChange(key)}
          className={`relative z-10 flex min-h-11 items-center justify-center gap-2 rounded-xl px-2 py-2 text-xs font-bold transition-colors sm:text-sm ${
            value === key ? "text-[var(--brand-ink)]" : "text-[var(--ink-soft)] hover:text-[var(--ink)]"
          }`}
        >
          {Icon && <Icon size={16} aria-hidden="true" />}
          <span className="truncate">{label}</span>
        </button>
      ))}
    </div>
  );
}
