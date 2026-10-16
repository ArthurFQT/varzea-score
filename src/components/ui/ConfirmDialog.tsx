import { AlertTriangle } from "lucide-react";
import { Modal } from "./Modal";

interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal title={title} onClose={onCancel}>
      <div className="space-y-4">
        <div className="flex gap-3">
          <div className={`mt-0.5 rounded-lg p-2 ${destructive ? "bg-rose-500/10 text-rose-300" : "bg-amber-500/10 text-amber-300"}`}>
            <AlertTriangle size={18} />
          </div>
          <p className="text-sm leading-5 text-zinc-300">{message}</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={onCancel} className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-3 text-sm font-semibold text-zinc-300">
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-lg px-3 py-3 text-sm font-semibold ${
              destructive ? "bg-rose-500 text-white hover:bg-rose-400" : "bg-emerald-500 text-zinc-950 hover:bg-emerald-400"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
