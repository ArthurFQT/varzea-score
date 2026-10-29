import { ClipboardList, Radio, Trophy, UsersRound } from "lucide-react";
import type { ReactNode } from "react";
import { Tabs, type TabItem } from "../ui/Tabs";
import { AppHeader } from "./AppHeader";
import { BottomTabBar } from "./BottomTabBar";

export type AppScreen = "prepare" | "teams" | "match" | "tournament";

const NAV_ITEMS: TabItem<AppScreen>[] = [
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
      <div className="relative mx-auto max-w-5xl px-4 py-5 sm:px-6 sm:py-8">
        <AppHeader
          showDbPanel={showDbPanel}
          onToggleDatabase={onToggleDatabase}
          showUsersPanel={showUsersPanel}
          onToggleUsers={onToggleUsers}
        />

        <div className="mb-4 hidden sm:mb-5 sm:block">
          <Tabs items={NAV_ITEMS} value={screen} onChange={handleTabChange} />
        </div>

        <div className="pb-28 sm:pb-0">{children}</div>
      </div>

      <BottomTabBar items={NAV_ITEMS} value={screen} onChange={handleTabChange} />
    </div>
  );
}
