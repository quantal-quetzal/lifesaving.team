import NiceModal, { useModal } from "@ebay/nice-modal-react";
import { Plus } from "lucide-react";
import { useState } from "react";
import { IconButton } from "../shadcn/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../shadcn/Dialog";
import { NewAthleteForm } from "./NewAthleteForm";

const NewAthleteDialog = ({
  trainingGroupId,
}: {
  trainingGroupId?: number;
}) => {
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
          <DialogTitle>Neuer Athlet</DialogTitle>
          <DialogDescription />
        </DialogHeader>
        <NewAthleteForm
          trainingGroupId={trainingGroupId}
          beforeSubmit={() => setDisabled(true)}
          afterSuccessfulSubmit={() => modal.remove()}
          afterSubmit={() => setDisabled(false)}
        />
        <DialogFooter>
          <IconButton
            icon={Plus}
            disabled={disabled}
            loading={disabled}
            form="NewAthleteForm"
            type="submit"
            title="Submit"
          >
            Erstellen
          </IconButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export const NiceNewAthleteDialog = NiceModal.create(NewAthleteDialog);
