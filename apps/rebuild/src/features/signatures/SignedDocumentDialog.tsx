import { useCallback, useState } from "react";
import { Download, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import type { SignedDocumentType } from "./signedDocumentClient";
export type SignedPreview = {
  blob: Blob;
  type: SignedDocumentType;
  context: string;
  year?: number;
};
export function SignedDocumentDialog({
  preview,
  onClose,
}: {
  preview: SignedPreview;
  onClose: () => void;
}) {
  const [url, setUrl] = useState("");
  const attach = useCallback(
    (frame: HTMLIFrameElement | null) => {
      if (!frame) return;
      const src = URL.createObjectURL(preview.blob);
      frame.src = src;
      setUrl(src);
      return () => URL.revokeObjectURL(src);
    },
    [preview.blob],
  );
  const title =
    preview.type === "START_AUTHORIZATION"
      ? "Startberechtigung"
      : "Gesundheitsdeklaration";
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="flex h-[min(92dvh,60rem)] sm:max-w-5xl flex-col">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{preview.context}</DialogDescription>
        </DialogHeader>
        <iframe
          className="min-h-0 flex-1 w-full rounded border border-ink/15"
          title={title}
          ref={attach}
        />
        {url && (
          <DialogFooter>
            <Button asChild size="sm" variant="outline">
              <a href={url} target="_blank" rel="noreferrer">
                <ExternalLink aria-hidden />
                In neuem Tab öffnen
              </a>
            </Button>
            <Button asChild size="sm">
              <a
                href={url}
                download={title + "-" + (preview.year ?? "Dokument") + ".pdf"}
              >
                <Download aria-hidden />
                Herunterladen
              </a>
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
