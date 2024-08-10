import NiceModal, { useModal } from "@ebay/nice-modal-react";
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
} from "../ui/Dialog";
import { SquadMembersForm } from "./SquadMembersForm";

const SquadMembersDialog = ({ squadId }: { squadId: string }) => {
  const modal = useModal();

  const [disabled, setDisabled] = useState(false);

  return (
    <Dialog
      open={modal.visible}
      onOpenChange={(open) => {
        if (!open) modal.remove();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Kadermitglieder</DialogTitle>
          <DialogDescription />
        </DialogHeader>
        <div className="max-h-[calc(100vh-180px)] overflow-auto">
          <SquadMembersForm
            squadId={squadId}
            beforeSubmit={() => setDisabled(true)}
            afterSuccessfulSubmit={() => modal.remove()}
            afterSubmit={() => setDisabled(false)}
          />
        </div>
        <DialogFooter>
          <div className="w-full flex justify-between">
            <IconButton
              variant="outline"
              key="athlete_create"
              icon={Plus}
              title="Neuer Athlet"
              onClick={() => NiceModal.show(NiceNewAthleteDialog)}
            >
              Neuer Athlet
            </IconButton>
            <IconButton
              icon={CheckCircle2}
              disabled={disabled}
              loading={disabled}
              form="SquadMembersForm"
              type="submit"
              title="Submit"
            >
              Speichern
            </IconButton>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export const NiceSquadMembersDialog = NiceModal.create(SquadMembersDialog);
