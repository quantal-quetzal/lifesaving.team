import { CheckCircle2 } from "lucide-react";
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
import { GroupMembersDialogForm } from "./GroupMembersDialogForm";

export const GroupMembersDialog = ({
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
          <DialogTitle>Update the groups' members</DialogTitle>
          <DialogDescription />
        </DialogHeader>
        <div className="max-h-[calc(100vh-145px)] overflow-auto">
          <GroupMembersDialogForm
            trainingGroupId={trainingGroupId}
            beforeSubmit={() => setDisabled(true)}
            afterSuccessfulSubmit={() => setOpen(false)}
            afterSubmit={() => setDisabled(false)}
          />
        </div>
        <DialogFooter>
          <IconButton
            icon={CheckCircle2}
            disabled={disabled}
            loading={disabled}
            form="GroupMembersDialogForm"
            type="submit"
            title="Submit"
          >
            Save
          </IconButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
