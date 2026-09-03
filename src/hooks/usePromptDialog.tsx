import { useCallback, useState } from "react";
import { PromptDialog } from "../components/ui/PromptDialog";

interface PromptOptions {
  title: string;
  label: string;
  placeholder?: string;
  confirmLabel?: string;
  cancelLabel?: string;
}

interface PromptState extends PromptOptions {
  resolve: (value: string | null) => void;
}

export function usePromptDialog() {
  const [state, setState] = useState<PromptState | null>(null);

  const prompt = useCallback((options: PromptOptions) => {
    return new Promise<string | null>((resolve) => {
      setState({ ...options, resolve });
    });
  }, []);

  const dialog = state ? (
    <PromptDialog
      title={state.title}
      label={state.label}
      placeholder={state.placeholder}
      confirmLabel={state.confirmLabel}
      cancelLabel={state.cancelLabel}
      onConfirm={(value) => {
        state.resolve(value);
        setState(null);
      }}
      onCancel={() => {
        state.resolve(null);
        setState(null);
      }}
    />
  ) : null;

  return { prompt, dialog };
}
