export function svgBlob(svg: SVGSVGElement) {
  return new Blob([new XMLSerializer().serializeToString(svg)], {
    type: "image/svg+xml;charset=utf-8",
  });
}

export async function renderPng(svg: SVGSVGElement, signal: AbortSignal) {
  const source = URL.createObjectURL(svgBlob(svg));
  try {
    const img = new Image();
    img.src = source;
    await img.decode();
    signal.throwIfAborted();
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas nicht verfügbar");
    context.drawImage(img, 0, 0);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (blob) =>
          blob
            ? resolve(blob)
            : reject(new Error("PNG konnte nicht erstellt werden")),
        "image/png",
      ),
    );
  } finally {
    URL.revokeObjectURL(source);
  }
}

export function download(blob: Blob, format: "png" | "svg") {
  const source = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = "lifesaving-qr." + format;
  link.href = source;
  link.click();
  setTimeout(() => URL.revokeObjectURL(source), 1000);
}
