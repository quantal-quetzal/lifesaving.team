import NiceModal, { useModal } from "@ebay/nice-modal-react";
import { Plus } from "lucide-react";
import { useState } from "react";
import { IconButton } from "../shadcn/Button";
import { Dialog, DialogContent, DialogFooter } from "../shadcn/Dialog";
import { NewDisciplineForm } from "./NewDisciplineForm";

export const NewDisciplineModal = NiceModal.create(() => {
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
        <NewDisciplineForm
          beforeSubmit={() => setDisabled(true)}
          afterSuccessfulSubmit={() => modal.remove()}
          afterSubmit={() => setDisabled(false)}
        />
        <DialogFooter>
          <IconButton
            icon={Plus}
            disabled={disabled}
            loading={disabled}
            form="NewDisciplineForm"
            type="submit"
            title="Submit"
          >
            Create
          </IconButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
});
