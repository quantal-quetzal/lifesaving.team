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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { landesverbaende, type Landesverband } from "./model";

type CreateOrganizationDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (
    name: string,
    landesverband: Landesverband,
    bezirk: string,
    gliederung: string,
  ) => boolean;
};

export function CreateOrganizationDialog({
  open,
  onOpenChange,
  onCreate,
}: CreateOrganizationDialogProps) {
  const [name, setName] = useState("");
  const [landesverband, setLandesverband] = useState<Landesverband | "">("");
  const [bezirk, setBezirk] = useState("");
  const [gliederung, setGliederung] = useState("");
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Name erforderlich.");
      return;
    }
    if (!landesverband || !bezirk.trim() || !gliederung.trim()) {
      setError("Bitte Landesverband, Bezirk und Gliederung ergänzen.");
      return;
    }

    if (!onCreate(trimmedName, landesverband, bezirk, gliederung)) {
      setError("Organisation konnte nicht angelegt werden.");
      return;
    }
    setName("");
    setLandesverband("");
    setBezirk("");
    setGliederung("");
    setError("");
    onOpenChange(false);
  }

  function changeOpen(nextOpen: boolean) {
    if (!nextOpen) {
      setName("");
      setLandesverband("");
      setBezirk("");
      setGliederung("");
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
              id="organization-name"
              maxLength={255}
              required
              onChange={(event) => {
                setName(event.target.value);
                setError("");
              }}
              value={name}
            />
          </label>
          <fieldset className="grid gap-3 border-t border-ink/15 pt-4">
            <legend className="text-sm font-bold">DLRG-Gliederung</legend>
            <label
              className="grid gap-2 text-sm font-bold"
              htmlFor="organization-landesverband"
            >
              Landesverband
              <Select
                onValueChange={(value) => {
                  setLandesverband(value as Landesverband);
                  setError("");
                }}
                value={landesverband}
              >
                <SelectTrigger
                  aria-required="true"
                  id="organization-landesverband"
                >
                  <SelectValue placeholder="Auswählen" />
                </SelectTrigger>
                <SelectContent>
                  {landesverbaende.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label
                className="grid gap-2 text-sm font-bold"
                htmlFor="organization-bezirk"
              >
                Bezirk
                <Input
                  id="organization-bezirk"
                  maxLength={255}
                  onChange={(event) => {
                    setBezirk(event.target.value);
                    setError("");
                  }}
                  required
                  value={bezirk}
                />
              </label>
              <label
                className="grid gap-2 text-sm font-bold"
                htmlFor="organization-gliederung"
              >
                Gliederung
                <Input
                  id="organization-gliederung"
                  maxLength={255}
                  onChange={(event) => {
                    setGliederung(event.target.value);
                    setError("");
                  }}
                  required
                  value={gliederung}
                />
              </label>
            </div>
          </fieldset>
          {error && (
            <p className="text-sm font-medium text-destructive" role="alert">
              {error}
            </p>
          )}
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
