import { BarChart3, ClipboardCheck, Database, Radio, Scale, Shuffle, Users } from "lucide-react";
import { Logo } from "./components/ui/Logo";

interface LandingProps {
  onEnter: () => void;
}

const STEPS = [
  {
    icon: ClipboardCheck,
    title: "Confirma presença",
    body: "Entra no site e marca sua vaga na pelada. Ninguém confirma por você, e você não confirma por ninguém.",
  },
  {
    icon: Shuffle,
    title: "Sorteio equilibrado",
    body: "Os times saem parelhos, balanceados pela nota de cada jogador — sem achismo de quem monta a lista.",
  },
  {
    icon: Radio,
    title: "Placar ao vivo",
    body: "Gols e assistências registrados durante o jogo. Quem não foi acompanha em tempo real pelo celular.",
  },
  {
    icon: BarChart3,
    title: "Estatísticas",
    body: "Artilharia, assistências e histórico de cada pelada guardados — sempre à mão pra resolver a resenha.",
  },
];

const FEATURES = [
  {
    icon: Users,
    title: "Sem treta de lista",
    body: "Cada jogador confirma a própria presença. Acabou a discussão de quem colocou quem no grupo do WhatsApp.",
  },
  {
    icon: Scale,
    title: "Sorteio justo",
    body: "As estrelas de cada jogador equilibram os times automaticamente — o sorteio decide, não a opinião de um só.",
  },
  {
    icon: Database,
    title: "Tudo registrado",
    body: "Placar, gols, assistências e torneios ficam salvos. Dá pra conferir quem é o artilheiro do mês em segundos.",
  },
];

export default function Landing({ onEnter }: LandingProps) {
  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[var(--bg)] text-[var(--ink)]">
      <div className="pitch-backdrop pointer-events-none absolute inset-x-0 top-0 h-[640px]" />

      <div className="relative mx-auto max-w-5xl px-4 sm:px-6">
        <nav className="flex items-center justify-between py-5 sm:py-6">
          <div className="flex items-center gap-2.5">
            <div className="grid size-9 shrink-0 place-items-center rounded-lg border border-[var(--brand)]/20 bg-[var(--brand)]/10 text-[var(--brand)]">
              <Logo size={19} strokeWidth={2.4} />
            </div>
            <span className="font-[var(--font-display)] text-xl font-semibold tracking-tight">VárzeaScore</span>
          </div>
          <button
            type="button"
            onClick={onEnter}
            className="rounded-lg bg-[var(--brand)] px-4 py-2.5 text-sm font-bold text-[var(--brand-ink)] transition-transform hover:-translate-y-0.5"
          >
            Entrar
          </button>
        </nav>

        <section className="grid gap-10 py-10 sm:py-16 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-14">
          <div>
            <span className="mb-4 block text-xs font-bold uppercase tracking-[0.2em] text-[var(--brand)]">
              Futebol de comunidade
            </span>
            <h1 className="font-[var(--font-display)] text-[clamp(2.75rem,8vw,4.5rem)] font-bold leading-[0.95] text-balance">
              Marca presença.
              <br />A gente cuida do resto.
            </h1>
            <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-[var(--ink-soft)] sm:text-lg">
              Confirma pela própria conta — sem disputa de lista no grupo. Sorteio equilibrado, placar ao vivo e
              estatística de cada pelada.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onEnter}
                className="rounded-lg bg-[var(--brand)] px-6 py-3.5 text-sm font-bold text-[var(--brand-ink)] transition-transform hover:-translate-y-0.5"
              >
                Entrar
              </button>
              <a
                href="#como-funciona"
                className="rounded-lg border border-[var(--border)] px-6 py-3.5 text-sm font-bold text-[var(--ink)] transition-colors hover:bg-[var(--surface)]"
              >
                Como funciona
              </a>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="relative aspect-square border border-[var(--border)] bg-[var(--surface)]"
            style={{ clipPath: "polygon(0 0,100% 0,100% calc(100% - 32px),calc(100% - 32px) 100%,0 100%)" }}
          >
            <span className="absolute left-5 top-5 text-[11px] font-bold tracking-[0.1em] text-[var(--ink-soft)]">
              PELADA DE QUINTA
            </span>
            <span className="absolute right-5 top-5 flex items-center gap-1.5 text-[11px] font-bold text-[var(--danger)]">
              <span className="size-[7px] animate-pulse rounded-full bg-[var(--danger)]" />
              AO VIVO
            </span>
            <div className="absolute inset-[16%] rounded-full border-2 border-[var(--ink-soft)]/40" />
            <span className="absolute bottom-5 right-6 font-[var(--font-display)] text-5xl font-bold tabular-nums text-[var(--brand)] sm:text-6xl">
              3—2
            </span>
          </div>
        </section>

        <section id="como-funciona" className="scroll-mt-20 border-t border-[var(--border)] py-14 sm:py-20">
          <h2 className="font-[var(--font-display)] text-3xl font-semibold sm:text-4xl">Como funciona</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ icon: Icon, title, body }, index) => (
              <div key={title} className="flex flex-col gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="font-[var(--font-display)] text-3xl font-semibold text-[var(--ink-soft)]/50">
                    0{index + 1}
                  </span>
                  <div className="grid size-9 shrink-0 place-items-center rounded-lg border border-[var(--brand)]/20 bg-[var(--brand)]/10 text-[var(--brand)]">
                    <Icon size={17} aria-hidden="true" />
                  </div>
                </div>
                <h3 className="text-base font-bold">{title}</h3>
                <p className="text-sm leading-relaxed text-[var(--ink-soft)]">{body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-[var(--border)] py-14 sm:py-20">
          <h2 className="font-[var(--font-display)] text-3xl font-semibold sm:text-4xl">Por que organizar por aqui</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, body }) => (
              <div key={title} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
                <div className="grid size-10 shrink-0 place-items-center rounded-lg border border-[var(--brand)]/20 bg-[var(--brand)]/10 text-[var(--brand)]">
                  <Icon size={18} aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-base font-bold">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-soft)]">{body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-[var(--border)] py-14 text-center sm:py-20">
          <h2 className="font-[var(--font-display)] text-3xl font-semibold sm:text-4xl">Bora pra quadra?</h2>
          <p className="mx-auto mt-3 max-w-[48ch] text-sm leading-relaxed text-[var(--ink-soft)]">
            Hoje o VárzeaScore tá rodando com uma pelada só, pra gente testar redondinho antes de abrir pra mais
            gente. Em breve, outros grupos também vão poder criar a própria pelada por aqui.
          </p>
          <button
            type="button"
            onClick={onEnter}
            className="mt-6 rounded-lg bg-[var(--brand)] px-7 py-3.5 text-sm font-bold text-[var(--brand-ink)] transition-transform hover:-translate-y-0.5"
          >
            Entrar
          </button>
        </section>

        <footer className="border-t border-[var(--border)] py-6 text-center text-xs text-[var(--ink-soft)]">
          VárzeaScore — futebol de comunidade.
        </footer>
      </div>
    </div>
  );
}
