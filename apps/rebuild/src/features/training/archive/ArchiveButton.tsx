import { lazy, Suspense, useState } from "react";
import { Archive } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";

const ArchiveDialog = lazy(() => import("./ArchiveDialog"));
export function ArchiveButton() {
  const [open, setOpen] = useState(false);
  const [busy, lock] = useState(false);
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!busy) setOpen(v);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="w-full justify-start">
          <Archive />
          Trainingsarchiv
        </Button>
      </DialogTrigger>
      {open && (
        <Suspense fallback={<span role="status">Archiv wird geladen …</span>}>
          <ArchiveDialog busy={busy} lock={lock} />
        </Suspense>
      )}
    </Dialog>
  );
}
