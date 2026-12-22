import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

type CreateOrganizationDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (name: string) => boolean;
};

export function CreateOrganizationDialog({
  open,
  onOpenChange,
  onCreate,
}: CreateOrganizationDialogProps) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();

    if (!trimmedName) {
      setError("Name erforderlich.");
      return;
    }

    if (!onCreate(trimmedName)) {
      setError("Organisation konnte nicht angelegt werden.");
      return;
    }
    setName("");
    setError("");
    onOpenChange(false);
  }

  function changeOpen(nextOpen: boolean) {
    if (!nextOpen) {
      setName("");
      setError("");
    }
    onOpenChange(nextOpen);
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Organisation anlegen</DialogTitle>
        </DialogHeader>
        <form className="grid gap-5" onSubmit={submit}>
          <label
            className="grid gap-2 text-sm font-bold"
            htmlFor="organization-name"
          >
            Name
            <Input
              autoFocus
              aria-describedby={error ? "organization-name-error" : undefined}
              aria-invalid={Boolean(error)}
              id="organization-name"
              maxLength={255}
              onChange={(event) => {
                setName(event.target.value);
                setError("");
              }}
              value={name}
            />
            {error && (
              <span
                className="text-sm font-medium text-destructive"
                id="organization-name-error"
                role="alert"
              >
                {error}
              </span>
            )}
          </label>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Abbrechen
              </Button>
            </DialogClose>
            <Button type="submit">Erstellen</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
