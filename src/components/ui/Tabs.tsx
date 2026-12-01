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
  variant?: "pill" | "bottom-nav";
  className?: string;
}

export function Tabs<T extends string>({ items, value, onChange, variant = "pill", className = "" }: TabsProps<T>) {
  // -1 quando a tela atual não está no menu (Times, por exemplo). Virar 0 com
  // Math.max acendia "Agenda" numa tela que não é ela; melhor não acender nada.
  const activeIndex = items.findIndex((item) => item.key === value);
  const isBottomNav = variant === "bottom-nav";

  const tablist = (
    <div
      role="tablist"
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
      className={`relative grid gap-1 rounded-2xl p-1.5 ${isBottomNav ? "" : "border border-[var(--border)] bg-[var(--surface)]"} ${className}`}
    >
      {activeIndex >= 0 && (
        <div
          aria-hidden="true"
          style={{
            width: `calc(${100 / items.length}% - 0.3rem)`,
            transform: `translateX(${activeIndex * 100}%)`,
          }}
          className={`absolute inset-y-1.5 left-1.5 rounded-xl transition-transform duration-300 ease-out ${
            isBottomNav ? "bg-[var(--brand)]/10" : "bg-[var(--brand)] shadow-md shadow-black/20"
          }`}
        />
      )}
      {items.map(({ key, label, icon: Icon }) => (
        <button
          key={key}
          type="button"
          role="tab"
          aria-selected={value === key}
          onClick={() => onChange(key)}
          className={
            isBottomNav
              ? `relative z-10 flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-bold transition-colors ${
                  value === key ? "text-[var(--brand)]" : "text-[var(--ink-soft)]"
                }`
              : `relative z-10 flex min-h-11 items-center justify-center gap-2 rounded-xl px-2 py-2 text-xs font-bold transition-colors sm:text-sm ${
                  value === key ? "text-[var(--brand-ink)]" : "text-[var(--ink-soft)] hover:text-[var(--ink)]"
                }`
          }
        >
          {Icon && <Icon size={isBottomNav ? 20 : 16} aria-hidden="true" />}
          <span className={isBottomNav ? undefined : "truncate"}>{label}</span>
        </button>
      ))}
    </div>
  );

  if (!isBottomNav) return tablist;

  return (
    <nav
      aria-label="Navegação principal"
      className="bottom-nav-safe-area fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur sm:hidden"
    >
      <div className="mx-auto max-w-5xl px-2 pt-1.5">{tablist}</div>
    </nav>
  );
}
