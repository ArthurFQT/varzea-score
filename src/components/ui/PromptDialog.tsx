import { useState, type FormEvent } from "react";
import { Modal } from "./Modal";

interface PromptDialogProps {
  title: string;
  label: string;
  placeholder?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: (value: string) => void;
  onCancel: () => void;
}

export function PromptDialog({
  title,
  label,
  placeholder,
  confirmLabel = "Adicionar",
  cancelLabel = "Cancelar",
  onConfirm,
  onCancel,
}: PromptDialogProps) {
  const [value, setValue] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    onConfirm(trimmed);
  }

  return (
    <Modal title={title} onClose={onCancel}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block text-xs text-zinc-500">
          {label}
          <input
            autoFocus
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder={placeholder}
            className="mt-1 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-3 text-base text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={onCancel} className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-3 text-sm font-semibold text-zinc-300">
            {cancelLabel}
          </button>
          <button type="submit" className="rounded-lg bg-emerald-500 px-3 py-3 text-sm font-semibold text-zinc-950 hover:bg-emerald-400">
            {confirmLabel}
          </button>
        </div>
      </form>
    </Modal>
  );
}
