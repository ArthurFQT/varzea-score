import { CircleDot } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useAuth } from "../../hooks/useAuth";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { TextField } from "../ui/TextField";

export function LoginScreen() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register(email, password, name);
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Algo deu errado.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-zinc-950 text-zinc-100">
      <div className="pitch-backdrop pointer-events-none absolute inset-x-0 top-0 h-[560px]" />
      <div className="relative mx-auto flex min-h-screen max-w-sm flex-col justify-center px-4 py-10">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="grid size-14 shrink-0 place-items-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
            <CircleDot size={27} strokeWidth={2.4} />
          </div>
          <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-400">Futebol de comunidade</p>
          <h1 className="mt-1 text-2xl font-black tracking-tight">VárzeaScore</h1>
        </div>

        <Card as="form" onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex gap-2 rounded-lg border border-zinc-800 bg-zinc-950 p-1 text-sm">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`flex-1 rounded-md py-2 font-semibold transition-colors ${
                mode === "login" ? "bg-emerald-500 text-zinc-950" : "text-zinc-400"
              }`}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => setMode("register")}
              className={`flex-1 rounded-md py-2 font-semibold transition-colors ${
                mode === "register" ? "bg-emerald-500 text-zinc-950" : "text-zinc-400"
              }`}
            >
              Criar conta
            </button>
          </div>

          {mode === "register" && (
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
