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
import { NewTrainingSeriesForm } from "./NewTrainingSeriesForm";

export const NewTrainingSeriesDialog = ({
  trainingGroupId,
  children,
}: {
  trainingGroupId: number;
  children: React.ReactNode;
}) => {
  const [open, setOpen] = useState(false);
  const [disabled, setDisabled] = useState(false);
  return (
    <Dialog open={open} onOpenChange={(open) => setOpen(open)}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Erstelle eine neue Trainingsserie</DialogTitle>
          <DialogDescription />
        </DialogHeader>
        <NewTrainingSeriesForm
          trainingGroupId={trainingGroupId}
          beforeSubmit={() => setDisabled(true)}
          afterSuccessfulSubmit={() => setOpen(false)}
          afterSubmit={() => setDisabled(false)}
        />
        <DialogFooter>
          <IconButton
            icon={Plus}
            disabled={disabled}
            loading={disabled}
            form="NewTrainingSeriesForm"
            type="submit"
            title="Submit"
          >
            Create
          </IconButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
