import { useState } from "react";

export function useCopyToClipboard(resetAfter = 2000) {
  const [copied, setCopied] = useState(false);

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), resetAfter);
      return true;
    } catch (error) {
      console.error("Nao foi possivel copiar", error);
      return false;
    }
  }

  return { copied, copy };
}
