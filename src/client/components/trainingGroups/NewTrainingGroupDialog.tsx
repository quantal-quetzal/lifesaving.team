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
  DialogTrigger,
} from "../shadcn/Dialog";
import { NewTrainingGroupForm } from "./NewTrainingGroupForm";

export const NewTrainingGroupDialog = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [open, setOpen] = useState(false);
  const [disabled, setDisabled] = useState(false);
  return (
    <Dialog open={open} onOpenChange={(open) => setOpen(open)}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Erstelle eine neue Trainingsgruppe</DialogTitle>
          <DialogDescription />
        </DialogHeader>
        <NewTrainingGroupForm
          beforeSubmit={() => setDisabled(true)}
          afterSuccessfulSubmit={() => setOpen(false)}
          afterSubmit={() => setDisabled(false)}
        />
        <DialogFooter>
          <IconButton
            icon={Plus}
            disabled={disabled}
            loading={disabled}
            form="NewTrainingGroupForm"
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
