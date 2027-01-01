import { createPortal } from "react-dom";
import { useEffect, useState, type RefObject } from "react";
import { Copy, Download } from "lucide-react";
import { download, renderPng, svgBlob } from "./download";

export function ImageActions({
  preview,
}: {
  preview: RefObject<HTMLDivElement | null>;
}) {
  const [image, setImage] = useState<{
    blob: Blob;
    src: string;
    container: HTMLDivElement;
  } | null>(null);
  const [message, setMessage] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    let src: string | undefined;
    // Leave the vector preview visible while edits are in progress.
    const timer = setTimeout(async () => {
      const container = preview.current;
      const svg = container?.querySelector("svg");
      if (!svg || !container) return;
      try {
        const blob = await renderPng(svg, controller.signal);
        if (controller.signal.aborted) return;
        src = URL.createObjectURL(blob);
        setImage({ blob, src, container });
      } catch {
        if (!controller.signal.aborted)
          setMessage(
            "PNG konnte nicht erstellt werden. SVG ist weiterhin verfügbar.",
          );
      }
    }, 120);
    return () => {
      clearTimeout(timer);
      controller.abort();
      if (src) URL.revokeObjectURL(src);
    };
  }, [preview]);
  async function copy() {
    if (!image) return;
    try {
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": image.blob }),
      ]);
      setMessage("Bild kopiert.");
    } catch {
      setMessage(
        "Kopieren blockiert. Nutze das Bildmenü per Rechtsklick oder langem Drücken.",
      );
    }
  }
  const button =
    "flex cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2 font-bold disabled:opacity-50";
  return (
    <>
      {image &&
        createPortal(
          <img
            src={image.src}
            alt="QR-Code als PNG"
            className="absolute inset-0 size-full"
          />,
          image.container,
        )}
      <div className="grid grid-cols-2 gap-3">
        <button
          className={button + " col-span-2 bg-lime text-ink"}
          disabled={!image}
          onClick={copy}
        >
          <Copy size={18} />
          Bild kopieren
        </button>
        <button
          className={button + " border border-white/40"}
          disabled={!image}
          onClick={() => image && download(image.blob, "png")}
        >
          <Download size={18} />
          PNG
        </button>
        <button
          className={button + " border border-white/40"}
          onClick={() => {
            const svg = preview.current?.querySelector("svg");
            if (svg) download(svgBlob(svg), "svg");
          }}
        >
          <Download size={18} />
          SVG
        </button>
      </div>
      {message && (
        <p role="status" className="mt-2 text-sm">
          {message}
        </p>
      )}
    </>
  );
}
