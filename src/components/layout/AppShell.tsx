import { CalendarDays, ClipboardList, Radio, Trophy, UsersRound } from "lucide-react";
import type { ReactNode } from "react";
import { Tabs, type TabItem } from "../ui/Tabs";
import { AppHeader } from "./AppHeader";
import { VersionFooter } from "./VersionFooter";

export type AppScreen = "agenda" | "prepare" | "teams" | "match" | "tournament";

const NAV_ITEMS: TabItem<AppScreen>[] = [
  { key: "agenda", label: "Agenda", icon: CalendarDays },
  { key: "prepare", label: "Preparar", icon: ClipboardList },
  { key: "teams", label: "Times", icon: UsersRound },
  { key: "match", label: "Jogo", icon: Radio },
  { key: "tournament", label: "Torneio", icon: Trophy },
];

interface AppShellProps {
  screen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
  onPrepare: () => void;
  showDbPanel: boolean;
  onToggleDatabase: () => void;
  showUsersPanel: boolean;
  onToggleUsers: () => void;
  children: ReactNode;
}

export function AppShell({
  screen,
  onNavigate,
  onPrepare,
  showDbPanel,
  onToggleDatabase,
  showUsersPanel,
  onToggleUsers,
  children,
}: AppShellProps) {
  function handleTabChange(next: AppScreen) {
    if (next === "prepare") {
      onPrepare();
      return;
    }
    onNavigate(next);
  }

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[var(--bg)] text-[var(--ink)]">
      <div className="pitch-backdrop pointer-events-none absolute inset-x-0 top-0 h-[560px]" />
      <div className="relative">
        <AppHeader
          showDbPanel={showDbPanel}
          onToggleDatabase={onToggleDatabase}
          showUsersPanel={showUsersPanel}
          onToggleUsers={onToggleUsers}
        />

        <div className="mx-auto flex max-w-6xl gap-6 px-4 py-6 sm:gap-10 sm:px-6 sm:py-10">
          <nav aria-label="Navegação principal" className="hidden w-48 shrink-0 flex-col gap-2 sm:flex">
            {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
              const active = screen === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleTabChange(key)}
                  aria-current={active ? "page" : undefined}
                  className={`shape-pennant flex items-center gap-3 border px-4 py-4 text-left text-sm font-black uppercase tracking-wide transition-colors ${
                    active
                      ? "border-transparent bg-[var(--brand)] text-[var(--brand-ink)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-soft)] hover:border-[var(--brand)]/40 hover:text-[var(--ink)]"
                  }`}
                  style={{ ["--pennant-notch" as string]: "14px" }}
                >
                  {Icon && <Icon size={20} aria-hidden="true" />}
                  {label}
                </button>
              );
            })}
          </nav>

          <div className="min-w-0 flex-1 pb-28 sm:pb-0">
            {children}
            <VersionFooter />
          </div>
        </div>
      </div>

      <Tabs items={NAV_ITEMS} value={screen} onChange={handleTabChange} variant="bottom-nav" />
    </div>
  );
}
