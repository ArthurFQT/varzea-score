import { CircleDot, ClipboardList, Database, Radio, Trophy, UsersRound } from "lucide-react";

export type AppScreen = "prepare" | "teams" | "match" | "tournament";

interface AppNavigationProps {
  screen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
  onPrepare: () => void;
  showDbPanel: boolean;
  onToggleDatabase: () => void;
}

const NAV_ITEMS: { screen: AppScreen; label: string; icon: typeof ClipboardList }[] = [
  { screen: "prepare", label: "Preparar", icon: ClipboardList },
  { screen: "teams", label: "Times", icon: UsersRound },
  { screen: "match", label: "Jogo", icon: Radio },
  { screen: "tournament", label: "Torneio", icon: Trophy },
];

export function AppNavigation({
  screen,
  onNavigate,
  onPrepare,
  showDbPanel,
  onToggleDatabase,
}: AppNavigationProps) {
  return (
    <>
      <header className="app-card mb-4 flex items-center justify-between gap-3 rounded-2xl p-3 sm:mb-5 sm:p-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid size-11 shrink-0 place-items-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 sm:size-14">
            <CircleDot size={27} strokeWidth={2.4} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-400 sm:tracking-[0.22em]">
              Futebol de comunidade
            </p>
            <h1 className="mt-0.5 truncate text-lg font-black tracking-tight sm:text-2xl">Sorteio da Pelada</h1>
            <p className="mt-0.5 hidden text-sm text-zinc-500 sm:block">Escalação, rodada e resenha no mesmo lugar.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleDatabase}
          aria-label={showDbPanel ? "Fechar banco de jogadores" : "Abrir banco de jogadores"}
          title="Banco de jogadores"
          className="flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-zinc-700/70 bg-zinc-800/70 px-3 text-xs font-semibold text-zinc-300 hover:border-zinc-600 hover:bg-zinc-700/80"
        >
          <Database size={16} aria-hidden="true" />
          <span className="hidden sm:inline">Banco de jogadores</span>
        </button>
      </header>

      <nav
        aria-label="Navegação principal"
        className="mb-4 grid grid-cols-2 gap-1.5 rounded-2xl border border-zinc-800/90 bg-zinc-900/80 p-1.5 sm:mb-5 sm:grid-cols-4 sm:gap-2 sm:p-2"
      >
        {NAV_ITEMS.map(({ screen: itemScreen, label, icon: Icon }) => (
          <button
            key={itemScreen}
            type="button"
            onClick={itemScreen === "prepare" ? onPrepare : () => onNavigate(itemScreen)}
            aria-current={screen === itemScreen ? "page" : undefined}
            className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-2 py-2 text-xs font-bold sm:text-sm ${
              screen === itemScreen
                ? "bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-950/30"
                : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
            }`}
          >
            <Icon size={17} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
