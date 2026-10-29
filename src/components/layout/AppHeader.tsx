import { Database, LogOut, Users } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { Button } from "../ui/Button";
import { Logo } from "../ui/Logo";

interface AppHeaderProps {
  showDbPanel: boolean;
  onToggleDatabase: () => void;
  showUsersPanel: boolean;
  onToggleUsers: () => void;
}

export function AppHeader({ showDbPanel, onToggleDatabase, showUsersPanel, onToggleUsers }: AppHeaderProps) {
  const { user, logout } = useAuth();

  return (
    <header className="app-card mb-4 flex items-center justify-between gap-3 rounded-2xl p-3 sm:mb-5 sm:p-5">
      <div className="flex min-w-0 items-center gap-3">
        <div
          className="shape-pennant grid size-11 shrink-0 place-items-center border border-[var(--brand)]/20 bg-[var(--brand)]/10 text-[var(--brand)] sm:size-14"
          style={{ ["--pennant-notch" as string]: "10px" }}
        >
          <Logo size={27} strokeWidth={2.4} />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--brand)] sm:tracking-[0.22em]">
            Futebol de comunidade
          </p>
          <h1 className="mt-0.5 truncate font-[var(--font-display)] text-2xl font-semibold tracking-tight sm:text-3xl">
            VárzeaScore
          </h1>
          <p className="mt-0.5 hidden text-sm text-[var(--ink-soft)] sm:block">Escalação, rodada e resenha no mesmo lugar.</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          icon={<Database size={16} aria-hidden="true" />}
          onClick={onToggleDatabase}
          aria-label={showDbPanel ? "Fechar banco de jogadores" : "Abrir banco de jogadores"}
          title="Banco de jogadores"
        >
          <span className="hidden sm:inline">Banco de jogadores</span>
        </Button>
        <Button
          variant="secondary"
          size="sm"
          icon={<Users size={16} aria-hidden="true" />}
          onClick={onToggleUsers}
          aria-label={showUsersPanel ? "Fechar usuários" : "Abrir usuários"}
          title="Usuários"
        >
          <span className="hidden sm:inline">Usuários</span>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          icon={<LogOut size={16} aria-hidden="true" />}
          onClick={() => logout()}
          aria-label="Sair"
          title={user ? `Sair (${user.name})` : "Sair"}
        />
      </div>
    </header>
  );
}
