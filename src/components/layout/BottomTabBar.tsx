import type { TabItem } from "../ui/Tabs";

interface BottomTabBarProps<T extends string> {
  items: TabItem<T>[];
  value: T;
  onChange: (key: T) => void;
}

export function BottomTabBar<T extends string>({ items, value, onChange }: BottomTabBarProps<T>) {
  const activeIndex = Math.max(0, items.findIndex((item) => item.key === value));

  return (
    <nav
      aria-label="Navegação principal"
      className="bottom-nav-safe-area fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur sm:hidden"
    >
      <div className="mx-auto max-w-5xl px-2 pt-1.5">
        <div
          role="tablist"
          style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
          className="relative grid gap-1 rounded-2xl p-1.5"
        >
          <div
            aria-hidden="true"
            style={{
              width: `calc(${100 / items.length}% - 0.3rem)`,
              transform: `translateX(${activeIndex * 100}%)`,
            }}
            className="absolute inset-y-1.5 left-1.5 rounded-xl bg-[var(--brand)]/10 transition-transform duration-300 ease-out"
          />
          {items.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={value === key}
              onClick={() => onChange(key)}
              className={`relative z-10 flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-bold transition-colors ${
                value === key ? "text-[var(--brand)]" : "text-[var(--ink-soft)]"
              }`}
            >
              {Icon && <Icon size={20} aria-hidden="true" />}
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}
