import { useCallback, useRef, useState } from "react";

export function useShareImage(filename: string) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isSharing, setIsSharing] = useState(false);

  const getBlob = useCallback((): Promise<Blob | null> => {
    return new Promise((resolve) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        resolve(null);
        return;
      }
      canvas.toBlob((blob) => resolve(blob), "image/png");
    });
  }, []);

  const download = useCallback(async () => {
    const blob = await getBlob();
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }, [filename, getBlob]);

  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function" && typeof navigator.canShare === "function";

  const share = useCallback(
    async (title: string, text: string) => {
      const blob = await getBlob();
      if (!blob) return false;
      const file = new File([blob], filename, { type: "image/png" });
      if (!navigator.canShare?.({ files: [file] })) return false;

      setIsSharing(true);
      try {
        await navigator.share({ files: [file], title, text });
        return true;
      } catch (error) {
        if ((error as DOMException)?.name !== "AbortError") {
          console.error("Nao foi possivel compartilhar a imagem", error);
        }
        return false;
      } finally {
        setIsSharing(false);
      }
    },
    [filename, getBlob]
  );

  return { canvasRef, download, share, canShare, isSharing };
}
