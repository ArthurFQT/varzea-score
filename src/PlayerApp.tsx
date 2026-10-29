import { LogOut } from "lucide-react";
import { useAuth } from "./hooks/useAuth";
import { Button } from "./components/ui/Button";
import { Card } from "./components/ui/Card";
import { Logo } from "./components/ui/Logo";

export default function PlayerApp() {
  const { user, logout } = useAuth();

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-zinc-950 text-zinc-100">
      <div className="pitch-backdrop pointer-events-none absolute inset-x-0 top-0 h-[560px]" />
      <div className="relative mx-auto max-w-sm px-4 py-10">
        <header className="app-card mb-4 flex items-center justify-between gap-3 rounded-2xl p-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid size-11 shrink-0 place-items-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
              <Logo size={23} strokeWidth={2.4} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-400">VárzeaScore</p>
              <p className="truncate text-sm font-semibold">{user?.name}</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" icon={<LogOut size={16} aria-hidden="true" />} onClick={() => logout()}>
            Sair
          </Button>
        </header>

        <Card className="text-center text-sm text-zinc-400">
          Em breve você vai poder confirmar sua presença na próxima pelada por aqui.
        </Card>
      </div>
    </div>
  );
}
