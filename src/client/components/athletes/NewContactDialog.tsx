import NiceModal, { useModal } from "@ebay/nice-modal-react";
import { Plus } from "lucide-react";
import { useState } from "react";
import { IconButton } from "../ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/Dialog";
import { NewContactForm } from "./NewContactForm";

const NewContactDialog = ({ athleteId }: { athleteId?: string }) => {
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
          <DialogTitle>Neuer Kontakt</DialogTitle>
          <DialogDescription />
        </DialogHeader>
        <NewContactForm
          athleteId={athleteId}
          beforeSubmit={() => setDisabled(true)}
          afterSuccessfulSubmit={() => modal.remove()}
          afterSubmit={() => setDisabled(false)}
        />
        <DialogFooter>
          <IconButton
            icon={Plus}
            disabled={disabled}
            loading={disabled}
            form="NewContactForm"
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

export const NiceNewContactDialog = NiceModal.create(NewContactDialog);
