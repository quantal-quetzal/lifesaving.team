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
import { UpdateItemForm } from "./UpdateItemForm";

const UpdateItemDialog = ({ itemId }: { itemId: number }) => {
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
          <DialogTitle>Update item</DialogTitle>
          <DialogDescription />
        </DialogHeader>
        <UpdateItemForm
          itemId={itemId}
          beforeSubmit={() => setDisabled(true)}
          afterSuccessfulSubmit={() => modal.remove()}
          afterSubmit={() => setDisabled(false)}
        />
        <DialogFooter>
          <IconButton
            icon={Plus} // You might want a different icon for update
            disabled={disabled}
            loading={disabled}
            form="UpdateItemForm"
            type="submit"
            title="Update"
          >
            Update
          </IconButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export const NiceUpdateItemDialog = NiceModal.create(UpdateItemDialog);
