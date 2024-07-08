import NiceModal, { useModal } from "@ebay/nice-modal-react";
import { Download } from "lucide-react";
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
import { PrintInvoicesCSVForm } from "./PrintInvoicesCSVForm";

const PrintInvoicesCSVDialog = ({ orderIds }: { orderIds: bigint[] }) => {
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
          <DialogTitle>Rechnungen für DLRG Manager exportieren</DialogTitle>
          <DialogDescription />
        </DialogHeader>
        <PrintInvoicesCSVForm
          orderIds={orderIds}
          beforeSubmit={() => setDisabled(true)}
          afterSuccessfulSubmit={() => modal.remove()}
          afterSubmit={() => setDisabled(false)}
        />
        <DialogFooter>
          <IconButton
            icon={Download}
            disabled={disabled}
            loading={disabled}
            form="PrintInvoicesCSVForm"
            type="submit"
            title="Submit"
          >
            Exportieren
          </IconButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export const NicePrintInvoicesCSVDialog = NiceModal.create(
  PrintInvoicesCSVDialog,
);
