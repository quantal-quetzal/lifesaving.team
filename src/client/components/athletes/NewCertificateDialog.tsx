import {} from "@radix-ui/react-dialog";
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
import { NewCertificateForm } from "./NewCertificateForm";

export const NewCertificateDialog = ({
  open,
  setOpen,
  athleteId,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  athleteId: number;
}) => {
  const [disabled, setDisabled] = useState(false);
  return (
    <Dialog open={open} onOpenChange={(open) => setOpen(open)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a new certificate</DialogTitle>
          <DialogDescription />
        </DialogHeader>
        <NewCertificateForm
          athleteId={athleteId}
          beforeSubmit={() => setDisabled(true)}
          afterSuccessfulSubmit={() => setOpen(false)}
          afterSubmit={() => setDisabled(false)}
        />
        <DialogFooter>
          <IconButton
            icon={Plus}
            disabled={disabled}
            loading={disabled}
            form="NewCertificateForm"
            type="submit"
            title="Submit"
          >
            Add
          </IconButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
