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
import { NewAthleteForm } from "./NewAthleteForm";

export const NewAthleteDialog = ({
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
          <DialogTitle>Add a new athlete</DialogTitle>
          <DialogDescription />
        </DialogHeader>
        <NewAthleteForm
          beforeSubmit={() => setDisabled(true)}
          afterSuccessfulSubmit={() => setOpen(false)}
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
            Add
          </IconButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
