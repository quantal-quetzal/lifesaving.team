import { nanoid } from "nanoid";
import { useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { CertificateExaminer } from "./model";

type Props = {
  open: boolean;
  examiners: CertificateExaminer[];
  referencedIds: Set<string>;
  onOpenChange: (open: boolean) => void;
  onSave: (id: string, name: string, licenseNumber: string) => boolean;
  onDelete: (id: string) => boolean;
};

export function ExaminerManagerDialog({
  open,
  examiners,
  referencedIds,
  onOpenChange,
  onSave,
  onDelete,
}: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<CertificateExaminer | null>(
    null,
  );

  function startCreate() {
    setEditingId(null);
    setName("");
    setLicenseNumber("");
    setError("");
  }

  function startEdit(examiner: CertificateExaminer) {
    setEditingId(examiner.id);
    setName(examiner.name);
    setLicenseNumber(examiner.licenseNumber);
    setError("");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) {
      setError("Name erforderlich.");
      return;
    }
    if (!onSave(editingId ?? nanoid(), name, licenseNumber)) {
      setError("Prüfer:in konnte nicht gespeichert werden.");
      return;
    }
    startCreate();
  }

  function confirmDelete() {
    if (deleteTarget) onDelete(deleteTarget.id);
    setDeleteTarget(null);
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Prüfer:innen verwalten</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3">
            {examiners.length ? (
              examiners.map((examiner) => (
                <div
                  className="flex items-center gap-2 rounded-md border p-3"
                  key={examiner.id}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">
                      {examiner.name}
                    </p>
                    {examiner.licenseNumber && (
                      <p className="text-xs text-ink-soft">
                        {examiner.licenseNumber}
                      </p>
                    )}
                    {referencedIds.has(examiner.id) && (
                      <p className="text-xs font-medium text-ink-soft">
                        Bei Abzeichen verwendet
                      </p>
                    )}
                  </div>
                  <Button
                    aria-label={`${examiner.name} bearbeiten`}
                    onClick={() => startEdit(examiner)}
                    size="icon-sm"
                    type="button"
                    variant="ghost"
                  >
                    <Pencil aria-hidden="true" />
                  </Button>
                  <Button
                    aria-label={`${examiner.name} löschen${referencedIds.has(examiner.id) ? " (bei Abzeichen verwendet)" : ""}`}
                    disabled={referencedIds.has(examiner.id)}
                    onClick={() => setDeleteTarget(examiner)}
                    size="icon-sm"
                    title={
                      referencedIds.has(examiner.id)
                        ? "Bei einem Abzeichen verwendet"
                        : "Löschen"
                    }
                    type="button"
                    variant="ghost"
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              ))
            ) : (
              <p className="py-2 text-sm text-ink-soft">
                Noch keine Prüfer:innen.
              </p>
            )}
          </div>
          <form className="grid gap-3 border-t pt-4" onSubmit={submit}>
            <h3 className="text-sm font-extrabold">
              {editingId ? "Prüfer:in bearbeiten" : "Prüfer:in hinzufügen"}
            </h3>
            <label
              className="grid gap-2 text-sm font-bold"
              htmlFor="examiner-name"
            >
              Name
              <Input
                autoComplete="name"
                id="examiner-name"
                maxLength={255}
                onChange={(event) => {
                  setName(event.target.value);
                  setError("");
                }}
                value={name}
              />
            </label>
            <label
              className="grid gap-2 text-sm font-bold"
              htmlFor="examiner-license"
            >
              Lizenznummer
              <Input
                id="examiner-license"
                maxLength={255}
                onChange={(event) => {
                  setLicenseNumber(event.target.value);
                  setError("");
                }}
                value={licenseNumber}
              />
            </label>
            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
            <DialogFooter>
              {editingId && (
                <Button onClick={startCreate} type="button" variant="outline">
                  Abbrechen
                </Button>
              )}
              <Button type="submit">
                <Plus aria-hidden="true" />
                {editingId ? "Änderungen speichern" : "Prüfer:in hinzufügen"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Prüfer:in löschen?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget?.name} wird aus der Organisation entfernt. Bereits
              zugeordnete Prüfer:innen können hier nicht gelöscht werden.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteTarget(null)}>
              Abbrechen
            </AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} variant="destructive">
              Löschen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
