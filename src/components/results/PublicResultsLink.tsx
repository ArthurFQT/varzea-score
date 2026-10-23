import { Check, Share2 } from "lucide-react";
import { useCopyToClipboard } from "../../hooks/useCopyToClipboard";
import { Button } from "../ui/Button";

export function PublicResultsLink({ drawEventId }: { drawEventId: string }) {
  const { copied, copy } = useCopyToClipboard();
  const url = `${window.location.origin}/resultados/${drawEventId}`;

  return (
    <Button variant="secondary" size="sm" onClick={() => void copy(url)}>
      {copied ? <Check size={14} /> : <Share2 size={14} />}
      {copied ? "Link copiado!" : "Resultados públicos"}
    </Button>
  );
}
