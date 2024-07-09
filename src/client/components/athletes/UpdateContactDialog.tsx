// UpdateContactDialog.tsx
import NiceModal, { useModal } from "@ebay/nice-modal-react";
import { Pencil } from "lucide-react";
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
import { UpdateContactForm } from "./UpdateContactForm";

interface UpdateContactDialogProps {
  contactId: string;
  athleteId?: string;
}

const UpdateContactDialog = ({
  contactId,
  athleteId,
}: UpdateContactDialogProps) => {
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
          <DialogTitle>Kontakt aktualisieren</DialogTitle>
          <DialogDescription />
        </DialogHeader>
        <UpdateContactForm
          contactId={contactId}
          athleteId={athleteId}
          beforeSubmit={() => setDisabled(true)}
          afterSuccessfulSubmit={() => modal.remove()}
          afterSubmit={() => setDisabled(false)}
        />
        <DialogFooter>
          <IconButton
            icon={Pencil}
            disabled={disabled}
            loading={disabled}
            form="UpdateContactForm"
            type="submit"
            title="Aktualisieren"
          >
            Aktualisieren
          </IconButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export const NiceUpdateContactDialog = NiceModal.create(UpdateContactDialog);
