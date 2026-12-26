import { useRef, useState } from "react";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
export function ShareLinkDialog({
  label,
  link,
  description,
  onClose,
}: {
  label: string;
  link: string;
  description: string;
  onClose: () => void;
}) {
  const field = useRef<HTMLInputElement>(null);
  const [manual, setManual] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setManual(false);
      toast.success("Link kopiert");
    } catch {
      field.current?.focus();
      field.current?.select();
      setManual(true);
    }
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{label}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Input
          ref={field}
          aria-label={label}
          readOnly
          value={link}
          onFocus={(e) => e.currentTarget.select()}
        />
        {manual && (
          <p role="status" className="text-sm">
            Der Browser erlaubt kein automatisches Kopieren. Kopiere den
            markierten Link manuell.
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Fertig
          </Button>
          <Button onClick={() => void copy()}>
            <Copy aria-hidden />
            Link kopieren
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
