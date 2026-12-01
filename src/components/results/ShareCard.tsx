import { Download, Share2 } from "lucide-react";
import { useEffect } from "react";
import { useShareImage } from "../../hooks/useShareImage";
import { aspectRatioFor, type CardFormat } from "../../utils/storyCard";
import { Button } from "../ui/Button";

interface ShareCardProps {
  label: string;
  filename: string;
  shareTitle: string;
  shareText: string;
  /** O desenho pode ser assíncrono: carregar escudo é ida e volta. */
  draw: (canvas: HTMLCanvasElement) => void | Promise<void>;
  format?: CardFormat;
}

export function ShareCard({ label, filename, shareTitle, shareText, draw, format = "story" }: ShareCardProps) {
  const { canvasRef, download, share, canShare, isSharing } = useShareImage(filename);

  useEffect(() => {
    if (canvasRef.current) void draw(canvasRef.current);
  }, [canvasRef, draw]);

  return (
    <div className="anim-fade-up flex flex-col items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
      <canvas ref={canvasRef} className="w-40 rounded-lg sm:w-44" style={{ aspectRatio: aspectRatioFor(format) }} />
      <p className="text-center text-xs font-semibold text-[var(--ink)]">{label}</p>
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
