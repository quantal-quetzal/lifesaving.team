import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { PageSection, ContentPanel } from "@/components/layout/page-layout";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus } from "lucide-react";
import { PickOne } from "../training/ResourceFields";
import { trainerName, type Trainer } from "./trainers";
type Draft = Pick<
  Trainer,
  "firstName" | "lastName" | "userId" | "archived" | "revision"
> & { id?: Trainer["_id"] };
export function TrainerDirectory({
  organizationId,
  admin,
  members,
}: {
  organizationId: Id<"organizations">;
  admin: boolean;
  members?: FunctionReturnType<typeof api.organizations.members>;
}) {
  const people = useQuery(api.schedule.trainers, { organizationId });
  const save = useMutation(api.schedule.saveTrainer),
    remove = useMutation(api.schedule.deleteTrainer);
  const [draft, set] = useState<Draft>();
  const [error, setError] = useState("");
  const [busy, lock] = useState(false);
  const [deleting, confirm] = useState(false);
  function open(value: Draft) {
    set(value);
    setError("");
    confirm(false);
  }
  async function submit(archived: boolean) {
    if (!draft || busy) return;
    lock(true);
    try {
      if (deleting && draft.id)
        await remove({
          organizationId,
          id: draft.id,
          revision: draft.revision,
        });
      else await save({ ...draft, organizationId, archived });
      set(undefined);
    } catch (e) {
      const message = String(e);
      setError(
        message.includes("TRAINER_USED")
          ? "Noch in einer Vorlage oder Einheit eingetragen. Der Eintrag bleibt archiviert."
          : message.includes("TRAINER_LINKED")
            ? "Dieses Konto ist bereits verknüpft."
            : "Änderung nicht möglich. Bitte erneut öffnen und prüfen.",
      );
    } finally {
      lock(false);
    }
  }
  function list(archived: boolean) {
    return (
      <div className="flex flex-wrap gap-2">
        {people
          ?.filter((p) => p.archived === archived)
          .map((person) => {
            const { _id: id, firstName, lastName, userId, revision } = person;
            const name = trainerName(person);
            return admin ? (
              <Button
                key={id}
                size="sm"
                variant="outline"
                className="max-w-full h-auto whitespace-normal [overflow-wrap:anywhere]"
                onClick={() =>
                  open({
                    id,
                    firstName,
                    lastName,
                    userId,
                    revision,
                    archived,
                  })
                }
              >
                {name}
              </Button>
            ) : (
              <span key={id}>{name}</span>
            );
          })}
      </div>
    );
  }
  return (
    <PageSection
      id="organization-trainers"
      title="Trainerteam"
      actions={
        admin && (
          <Button
            size="sm"
            onClick={() =>
              open({
                firstName: "",
                lastName: "",
                revision: 0,
                archived: false,
              })
            }
          >
            <Plus />
            Trainer
          </Button>
        )
      }
    >
      <ContentPanel>
        {list(false)}
        {people && !people.some((p) => !p.archived) && (
          <p>Keine aktiven Trainer.</p>
        )}
        {people?.some((p) => p.archived) && (
          <details className="mt-2">
            <summary>Archiv</summary>
            {list(true)}
          </details>
        )}
      </ContentPanel>
      {draft && (
        <Dialog
          open
          onOpenChange={(v) => {
            if (!v && !busy) set(undefined);
          }}
        >
          <DialogContent className="max-h-[92dvh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {deleting
                  ? "Trainer endgültig löschen?"
                  : draft.id
                    ? "Trainer bearbeiten"
                    : "Trainer anlegen"}
              </DialogTitle>
              <DialogDescription>
                {deleting
                  ? draft.firstName + " " + draft.lastName
                  : draft.archived
                    ? "Archiviert"
                    : draft.id
                      ? "Archivieren entfernt die Person aus Gruppenteams. Geplante Einheiten bleiben erhalten."
                      : null}
              </DialogDescription>
            </DialogHeader>
            <form
              className="grid gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                void submit(draft.archived);
              }}
            >
              {!deleting && (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {(["firstName", "lastName"] as const).map((key) => (
                      <label className="grid gap-1 text-sm font-bold" key={key}>
                        {key === "firstName" ? "Vorname" : "Nachname"}
                        <Input
                          required
                          maxLength={255}
                          pattern={".*\\S.*"}
                          value={draft[key]}
                          onChange={(e) =>
                            set({ ...draft, [key]: e.target.value })
                          }
                        />
                      </label>
                    ))}
                  </div>
                  {!!members?.length && (
                    <PickOne
                      label="Konto"
                      value={draft.userId ?? "none"}
                      options={{
                        none: "Ohne Konto",
                        ...Object.fromEntries(
                          members
                            .filter(
                              (m) =>
                                m.userId === draft.userId ||
                                !people?.some((p) => p.userId === m.userId),
                            )
                            .map((m) => [
                              m.userId,
                              m.email ?? "Mitglied " + m.userId.slice(-6),
                            ]),
                        ),
                      }}
                      change={(id) =>
                        set({
                          ...draft,
                          userId:
                            id === "none" ? undefined : (id as Id<"users">),
                        })
                      }
                    />
                  )}
                </>
              )}
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
              <DialogFooter className="flex-wrap">
                {draft.id && !deleting && (
                  <Button
                    type="button"
                    disabled={busy}
                    variant="outline"
                    onClick={() => void submit(!draft.archived)}
                  >
                    {draft.archived ? "Reaktivieren" : "Archivieren"}
                  </Button>
                )}
                {draft.archived && !deleting && (
                  <Button
                    type="button"
                    disabled={busy}
                    variant="outline"
                    onClick={() => confirm(true)}
                  >
                    Löschen
                  </Button>
                )}
                {deleting && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => confirm(false)}
                  >
                    Abbrechen
                  </Button>
                )}
                <Button
                  disabled={busy}
                  type="submit"
                  variant={deleting ? "destructive" : "default"}
                >
                  {deleting ? "Endgültig löschen" : "Speichern"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </PageSection>
  );
}
