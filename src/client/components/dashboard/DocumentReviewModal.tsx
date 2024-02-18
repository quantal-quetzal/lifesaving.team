import NiceModal, { useModal } from "@ebay/nice-modal-react";
import { Plus } from "lucide-react";
import { useState } from "react";
import { IconButton } from "../ui/Button";
import { Dialog, DialogContent, DialogFooter } from "../ui/Dialog";

const DocumentReviewModal = () => {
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
        Some form to review and assign the document here
        <DialogFooter>
          <IconButton
            icon={Plus}
            disabled={disabled}
            loading={disabled}
            type="submit"
            title="Submit"
          >
            Zuweisen
          </IconButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export const NiceDocumentReviewModal = NiceModal.create(DocumentReviewModal);
