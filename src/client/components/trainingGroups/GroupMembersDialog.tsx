import NiceModal from "@ebay/nice-modal-react";
import { CheckCircle2, Plus } from "lucide-react";
import { useState } from "react";
import { NiceNewAthleteDialog } from "../athletes/NewAthleteDialog";
import { IconButton } from "../ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/Dialog";
import { GroupMembersDialogForm } from "./GroupMembersDialogForm";

export const GroupMembersDialog = ({
  trainingGroupId,
  organizationId,
  children,
}: {
  trainingGroupId: string;
  organizationId: string;
  children: React.ReactNode;
}) => {
  const [open, setOpen] = useState(false);
  const [disabled, setDisabled] = useState(false);

  return (
    <Dialog open={open} onOpenChange={(open) => setOpen(open)}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Mitglieder verwalten</DialogTitle>
          <DialogDescription />
        </DialogHeader>
        <div className="max-h-[calc(100vh-180px)] overflow-auto">
          <GroupMembersDialogForm
            trainingGroupId={trainingGroupId}
            organizationId={organizationId}
            beforeSubmit={() => setDisabled(true)}
            afterSuccessfulSubmit={() => setOpen(false)}
            afterSubmit={() => setDisabled(false)}
          />
        </div>
        <DialogFooter>
          <div className="w-full flex justify-between">
            <IconButton
              variant="outline"
              key="athlete_create"
              icon={Plus}
              title="Person anlegen"
              onClick={() =>
                NiceModal.show(NiceNewAthleteDialog, { trainingGroupId })
              }
            >
              Person anlegen
            </IconButton>
            <IconButton
              icon={CheckCircle2}
              disabled={disabled}
              loading={disabled}
              form="GroupMembersDialogForm"
              type="submit"
              title="Speichern"
            >
              Speichern
            </IconButton>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
