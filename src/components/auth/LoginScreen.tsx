import { ArrowLeft } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "../../hooks/useAuth";
import type { ClaimablePlayer } from "../../types/player";
import { getClaimablePlayers } from "../../utils/authApi";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { Logo } from "../ui/Logo";
import { TextField } from "../ui/TextField";

interface LoginScreenProps {
  onBack?: () => void;
}

const NOT_LISTED = "__not_listed__";

// Pré-preenche o login com uma conta admin local só em dev, pra agilizar o fluxo.
// Credenciais vêm do .env (VITE_DEV_ADMIN_EMAIL / VITE_DEV_ADMIN_PASSWORD), nunca hardcoded.
const DEV_EMAIL = import.meta.env.DEV ? import.meta.env.VITE_DEV_ADMIN_EMAIL || "" : "";
const DEV_PASSWORD = import.meta.env.DEV ? import.meta.env.VITE_DEV_ADMIN_PASSWORD || "" : "";

export function LoginScreen({ onBack }: LoginScreenProps) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [claimablePlayers, setClaimablePlayers] = useState<ClaimablePlayer[]>([]);
  const [playerKey, setPlayerKey] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState(DEV_EMAIL);
  const [password, setPassword] = useState(DEV_PASSWORD);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (mode !== "register") return;
    let active = true;
    getClaimablePlayers()
      .then((list) => {
        if (active) setClaimablePlayers(list);
      })
      .catch(() => {
        if (active) setClaimablePlayers([]);
      });
    return () => {
      active = false;
    };
  }, [mode]);

  const showNameField = claimablePlayers.length === 0 || playerKey === NOT_LISTED;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register(email, password, showNameField ? name : null, showNameField ? null : playerKey || null);
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Algo deu errado.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[var(--bg)] text-[var(--ink)]">
      <div className="pitch-backdrop pointer-events-none absolute inset-x-0 top-0 h-[560px]" />
      <div className="relative mx-auto flex min-h-screen max-w-sm flex-col justify-center px-4 py-10">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="mb-6 flex items-center gap-1.5 self-start text-xs font-semibold text-[var(--ink-soft)] hover:text-[var(--ink)]"
          >
            <ArrowLeft size={14} aria-hidden="true" /> Voltar
          </button>
        )}

        <div className="mb-6 flex flex-col items-center text-center">
          <div className="grid size-14 shrink-0 place-items-center rounded-xl border border-[var(--brand)]/20 bg-[var(--brand)]/10 text-[var(--brand)]">
            <Logo size={27} strokeWidth={2.4} />
          </div>
          <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--brand)]">
            Futebol de comunidade
          </p>
          <h1 className="mt-1 font-[var(--font-display)] text-3xl font-semibold tracking-tight">VárzeaScore</h1>
        </div>

        <Card as="form" onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-1 text-sm">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`flex-1 rounded-md py-2 font-semibold transition-colors ${
                mode === "login" ? "bg-[var(--brand)] text-[var(--brand-ink)]" : "text-[var(--ink-soft)]"
              }`}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => setMode("register")}
              className={`flex-1 rounded-md py-2 font-semibold transition-colors ${
                mode === "register" ? "bg-[var(--brand)] text-[var(--brand-ink)]" : "text-[var(--ink-soft)]"
              }`}
            >
              Criar conta
            </button>
          </div>

          {mode === "register" && claimablePlayers.length > 0 && (
            <label className="block text-xs text-[var(--ink-soft)]">
              Quem é você?
              <select
                value={playerKey}
                onChange={(event) => setPlayerKey(event.target.value)}
                required
                className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-3 text-base text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)]"
              >
                <option value="" disabled>
                  Selecione seu nome na lista
                </option>
                {claimablePlayers.map((player) => (
                  <option key={player.key} value={player.key}>
                    {player.name}
                  </option>
                ))}
                <option value={NOT_LISTED}>Não encontrei meu nome</option>
              </select>
            </label>
          )}

          {mode === "register" && showNameField && (
            <TextField
              label="Nome"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Seu nome"
              autoComplete="name"
              required
            />
          )}

          <TextField
            label="E-mail"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="voce@exemplo.com"
            autoComplete="email"
            required
          />

          <TextField
            label="Senha"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            minLength={mode === "register" ? 8 : undefined}
            required
          />

          {error && <Alert tone="error">{error}</Alert>}

          <Button type="submit" fullWidth disabled={submitting}>
            {submitting ? "Aguarde..." : mode === "login" ? "Entrar" : "Criar conta"}
          </Button>
        </Card>
      </div>
    </div>
  );
}
