import { Download, Share2 } from "lucide-react";
import { useEffect } from "react";
import { useShareImage } from "../../hooks/useShareImage";
import { Button } from "../ui/Button";

interface ShareCardProps {
  label: string;
  filename: string;
  shareTitle: string;
  shareText: string;
  draw: (canvas: HTMLCanvasElement) => void;
}

export function ShareCard({ label, filename, shareTitle, shareText, draw }: ShareCardProps) {
  const { canvasRef, download, share, canShare, isSharing } = useShareImage(filename);

  useEffect(() => {
    if (canvasRef.current) draw(canvasRef.current);
  }, [canvasRef, draw]);

  return (
    <div className="anim-fade-up flex flex-col items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-950 p-3">
      <canvas ref={canvasRef} className="w-40 rounded-lg shadow-lg shadow-black/30 sm:w-48" style={{ aspectRatio: "9 / 16" }} />
      <p className="text-center text-xs font-semibold text-zinc-300">{label}</p>
      <div className="flex w-full gap-2">
        <Button variant="secondary" size="sm" fullWidth onClick={() => void download()}>
          <Download size={14} /> Baixar
        </Button>
        {canShare && (
          <Button size="sm" fullWidth disabled={isSharing} onClick={() => void share(shareTitle, shareText)}>
            <Share2 size={14} /> Compartilhar
          </Button>
        )}
      </div>
    </div>
  );
}
