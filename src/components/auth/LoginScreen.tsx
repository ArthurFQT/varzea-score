import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "../../hooks/useAuth";
import type { ClaimablePlayer } from "../../types/player";
import { getClaimablePlayers } from "../../utils/authApi";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { Wordmark } from "../ui/Wordmark";
import { NOT_LISTED, PlayerPicker } from "./PlayerPicker";

interface LoginScreenProps {
  onBack?: () => void;
}

// Pré-preenche o login com uma conta admin local só em dev, pra agilizar o fluxo.
// Credenciais vêm do .env (VITE_DEV_ADMIN_EMAIL / VITE_DEV_ADMIN_PASSWORD), nunca hardcoded.
// Não vale para o cadastro: lá um e-mail que já existe só rende 409.
const DEV_EMAIL = import.meta.env.DEV ? import.meta.env.VITE_DEV_ADMIN_EMAIL || "" : "";
const DEV_PASSWORD = import.meta.env.DEV ? import.meta.env.VITE_DEV_ADMIN_PASSWORD || "" : "";

type Mode = "login" | "register";
type FieldErrors = { email?: string; password?: string; name?: string };

/** O servidor responde em inglês e por código; aqui vira recado em português, no campo certo. */
function toFieldErrors(message: string, mode: Mode): { fields: FieldErrors; form: string | null } {
  if (message.includes("already registered")) {
    return { fields: { email: "Esse e-mail já tem conta. Entre em vez de criar uma." }, form: null };
  }
  if (message.includes("Invalid credentials")) {
    return { fields: {}, form: "E-mail ou senha não conferem." };
  }
  if (message.includes("Invalid request") && mode === "register") {
    return { fields: { password: "A senha precisa de pelo menos 8 caracteres." }, form: null };
  }
  return { fields: {}, form: message };
}

export function LoginScreen({ onBack }: LoginScreenProps) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<Mode>("login");
  const [claimablePlayers, setClaimablePlayers] = useState<ClaimablePlayer[]>([]);
  const [playerKey, setPlayerKey] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState(DEV_EMAIL);
  const [password, setPassword] = useState(DEV_PASSWORD);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (mode !== "register") return;
    let active = true;
    getClaimablePlayers()
      .then((list) => active && setClaimablePlayers(list))
      .catch(() => active && setClaimablePlayers([]));
    return () => {
      active = false;
    };
  }, [mode]);

  // Sem escolha feita, trata como jogador novo: o campo de Nome precisa
  // aparecer. Antes ficava escondido e o cadastro ia com playerKey vazio, que
  // o servidor recusa — e a mensagem caía no campo errado, dizendo que o
  // problema era a senha.
  const isNewPlayer = claimablePlayers.length === 0 || playerKey === NOT_LISTED || playerKey === "";
  const isRegister = mode === "register";

  function switchMode(next: Mode) {
    setMode(next);
    setFieldErrors({});
    setFormError(null);
    // O prefill de dev serve para entrar, não para cadastrar.
    if (next === "register" && email === DEV_EMAIL) {
      setEmail("");
      setPassword("");
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFieldErrors({});
    setFormError(null);
    setSubmitting(true);

    try {
      if (isRegister) {
        await register(email, password, isNewPlayer ? name : null, isNewPlayer ? null : playerKey);
      } else {
        await login(email, password);
      }
    } catch (submitError) {
      const message = submitError instanceof Error ? submitError.message : "Algo deu errado. Tente de novo.";
      const { fields, form } = toFieldErrors(message, mode);
      setFieldErrors(fields);
      setFormError(form);
    } finally {
      setSubmitting(false);
    }
  }

  const fieldClass = (hasError: boolean) =>
    `w-full rounded-lg border bg-[var(--bg)] px-3 py-3 text-base text-[var(--ink)] focus:outline-none focus:ring-2 ${
      hasError
        ? "border-[var(--danger)] focus:ring-[var(--danger)]"
        : "border-[var(--border)] focus:ring-[var(--brand)]"
    }`;

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[var(--bg)] text-[var(--ink)]">
      <div className="pitch-backdrop pointer-events-none absolute inset-x-0 top-0 h-[560px]" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-[26rem] flex-col justify-center px-4 py-10">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="mb-8 flex items-center gap-1.5 self-start text-sm font-semibold text-[var(--ink-soft)] hover:text-[var(--ink)]"
          >
            <ArrowLeft size={15} aria-hidden="true" /> Voltar
          </button>
        )}

        <Wordmark size={46} className="mb-7" />

        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-sm shadow-black/5"
        >
          <div className="grid grid-cols-2 border-b border-[var(--border)]">
            {(["login", "register"] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => switchMode(value)}
                aria-pressed={mode === value}
                className={`py-3.5 text-sm font-semibold transition-colors first:rounded-tl-xl last:rounded-tr-xl ${
                  mode === value
                    ? "bg-[var(--brand)] text-[var(--brand-ink)]"
                    : "text-[var(--ink-soft)] hover:bg-[var(--bg)] hover:text-[var(--ink)]"
                }`}
              >
                {value === "login" ? "Entrar" : "Criar conta"}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-5 p-5">
            {isRegister && claimablePlayers.length > 0 && (
              <div>
                <span className="mb-2 block text-sm font-semibold">Quem é você?</span>
                <PlayerPicker players={claimablePlayers} value={playerKey} onChange={setPlayerKey} />
                <p className="mt-2 text-xs text-[var(--ink-soft)]">
                  Achando seu nome, você herda as peladas que já jogou.
                </p>
              </div>
            )}

            {isRegister && isNewPlayer && (
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">Nome</span>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Como te chamam na pelada"
                  autoComplete="name"
                  required
                  className={fieldClass(Boolean(fieldErrors.name))}
                />
              </label>
            )}

            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">E-mail</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="voce@exemplo.com"
                autoComplete="email"
                inputMode="email"
                required
                aria-invalid={Boolean(fieldErrors.email)}
                className={fieldClass(Boolean(fieldErrors.email))}
              />
              {fieldErrors.email && <span className="mt-1.5 block text-xs text-[var(--danger)]">{fieldErrors.email}</span>}
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">Senha</span>
              <span className="relative block">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={isRegister ? "Pelo menos 8 caracteres" : "Sua senha"}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  minLength={isRegister ? 8 : undefined}
                  required
                  aria-invalid={Boolean(fieldErrors.password)}
                  className={`${fieldClass(Boolean(fieldErrors.password))} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Esconder senha" : "Mostrar senha"}
                  className="absolute inset-y-0 right-0 grid w-11 place-items-center text-[var(--ink-soft)] hover:text-[var(--ink)]"
                >
                  {showPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                </button>
              </span>
              {fieldErrors.password && (
                <span className="mt-1.5 block text-xs text-[var(--danger)]">{fieldErrors.password}</span>
              )}
            </label>

            {formError && <Alert tone="error">{formError}</Alert>}

            <Button type="submit" fullWidth disabled={submitting}>
              {submitting ? "Entrando..." : isRegister ? "Criar conta" : "Entrar"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
