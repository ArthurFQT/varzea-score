import type { ReactNode } from "react";
import { Logo } from "../ui/Logo";
import { VersionFooter } from "./VersionFooter";

interface PublicShellProps {
  children: ReactNode;
}

export function PublicShell({ children }: PublicShellProps) {
  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[var(--bg)] text-[var(--ink)]">
      <div className="pitch-backdrop pointer-events-none absolute inset-x-0 top-0 h-[560px]" />
      <div className="relative mx-auto max-w-5xl px-4 py-5 sm:px-6 sm:py-8">
        <header className="app-card mb-4 flex items-center gap-3 rounded-2xl p-3 sm:mb-5 sm:p-5">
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
              Resultados da Pelada
            </h1>
          </div>
        </header>

        {children}

        <VersionFooter />
      </div>
    </div>
  );
}
