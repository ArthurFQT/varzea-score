import { ShieldCheck, Users, X } from "lucide-react";
import { useEffect, useState } from "react";
import * as authApi from "../../utils/authApi";
import type { AuthUser, UserRole } from "../../utils/authApi";
import { useAuth } from "../../hooks/useAuth";
import { Alert } from "../ui/Alert";
import { Card } from "../ui/Card";
import { SectionHeader } from "../ui/SectionHeader";

interface AdminUsersPanelProps {
  onClose: () => void;
}

export function AdminUsersPanel({ onClose }: AdminUsersPanelProps) {
  const { user: me } = useAuth();
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      setUsers(await authApi.listUsers());
    } catch {
      setError("Não foi possível carregar os usuários.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- loads the user list once when the panel opens
    void load();
  }, []);

  async function handleToggleRole(targetUser: AuthUser) {
    const nextRole: UserRole = targetUser.role === "admin" ? "player" : "admin";
    setUpdatingId(targetUser.id);
    setError("");
    try {
      const updated = await authApi.updateUserRole(targetUser.id, nextRole);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Não foi possível atualizar o papel.");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <Card className="anim-sheet-in mb-6">
      <SectionHeader
        icon={Users}
        title={`Usuários (${users.length})`}
        action={
          <button type="button" onClick={onClose} className="text-zinc-500 hover:text-zinc-300" aria-label="Fechar">
            <X size={16} />
          </button>
        }
      />

      <p className="mb-3 mt-3 text-xs text-zinc-600">
        Admins enxergam as notas de todos os jogadores e gerenciam a pelada. Jogadores só confirmam presença.
      </p>

      {error && (
        <Alert tone="warning" className="mb-3">
          {error}
        </Alert>
      )}

      {loading && <p className="text-sm text-zinc-500">Carregando...</p>}

      {!loading && users.length === 0 && <p className="text-sm text-zinc-500">Nenhum usuário cadastrado ainda.</p>}

      {!loading && users.length > 0 && (
        <div className="anim-stagger max-h-72 space-y-1.5 overflow-y-auto pr-1">
          {users.map((targetUser) => (
            <div
              key={targetUser.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2"
            >
              <div className="min-w-28 flex-1">
                <p className="truncate text-sm">
                  {targetUser.name} {targetUser.id === me?.id && <span className="text-zinc-500">(você)</span>}
                </p>
                <p className="truncate text-xs text-zinc-500">{targetUser.email}</p>
              </div>
              <button
                type="button"
                disabled={updatingId !== null}
                onClick={() => void handleToggleRole(targetUser)}
                className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors disabled:opacity-50 ${
                  targetUser.role === "admin"
                    ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                    : "border border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700"
                }`}
              >
                <ShieldCheck size={14} aria-hidden="true" />
                {targetUser.role === "admin" ? "Admin" : "Tornar admin"}
              </button>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
