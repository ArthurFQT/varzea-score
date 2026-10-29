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
    <header className="relative border-b border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 sm:py-6">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <div
            className="shape-pennant grid size-12 shrink-0 place-items-center border border-[var(--brand)]/20 bg-[var(--brand)]/10 text-[var(--brand)] sm:size-16"
            style={{ ["--pennant-notch" as string]: "12px" }}
          >
            <Logo size={30} strokeWidth={2.4} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--brand)] sm:tracking-[0.3em]">
              Futebol de comunidade
            </p>
            <h1 className="truncate font-[var(--font-display)] text-4xl font-bold uppercase leading-[0.9] tracking-tight sm:text-6xl">
              VárzeaScore
            </h1>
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
      </div>
    </header>
  );
}
