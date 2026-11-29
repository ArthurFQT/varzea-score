import { X } from "lucide-react";
import type { ReactNode } from "react";

interface ModalProps {
  title: string;
  children: ReactNode;
  onClose: () => void;
}

export function Modal({ title, children, onClose }: ModalProps) {
  return (
    <div className="anim-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-black/70 px-4 pb-4 sm:items-center sm:pb-0">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        // max-h + rolagem: formulário alto (criar evento) não pode empurrar os
        // botões para fora da tela numa viewport baixa.
        className="anim-sheet-in flex max-h-[90vh] w-full max-w-sm flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 shadow-2xl"
      >
        <div className="mb-3 flex shrink-0 items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-[var(--ink)]">{title}</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-[var(--ink-soft)] hover:bg-[var(--surface)] hover:text-[var(--ink)]" aria-label="Fechar">
            <X size={16} />
          </button>
        </div>
        <div className="-mx-4 min-h-0 flex-1 overflow-y-auto px-4">{children}</div>
      </div>
    </div>
  );
}
