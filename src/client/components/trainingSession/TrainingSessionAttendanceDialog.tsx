import { api } from "@/utils/api";
import NiceModal from "@ebay/nice-modal-react";
import { CheckCircle2, Plus } from "lucide-react";
import { useState } from "react";
import { NiceNewAthleteDialog } from "../athletes/NewAthleteDialog";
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
import { TrainingSessionAttendanceForm } from "./TrainingSessionAttendanceForm";

export const TrainingSessionAttendanceDialog = ({
  trainingSessionId,
  children,
}: {
  trainingSessionId: number;
  children: React.ReactNode;
}) => {
  const [open, setOpen] = useState(false);
  const [disabled, setDisabled] = useState(false);

  const { data: trainingSession } = api.trainingSession.getById.useQuery({
    id: trainingSessionId,
  });

  return (
    <Dialog open={open} onOpenChange={(open) => setOpen(open)}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Update this session's attendance</DialogTitle>
          <DialogDescription />
        </DialogHeader>
        <div className="max-h-[calc(100vh-145px)] overflow-auto">
          <TrainingSessionAttendanceForm
            trainingSessionId={trainingSessionId}
            beforeSubmit={() => setDisabled(true)}
            afterSuccessfulSubmit={() => setOpen(false)}
            afterSubmit={() => setDisabled(false)}
          />
        </div>
        <DialogFooter>
          <div className="w-full flex justify-between">
            <IconButton
              variant="outline"
              key="athlete_create"
              icon={Plus}
              title="Create new athlete"
              onClick={() =>
                NiceModal.show(NiceNewAthleteDialog, {
                  trainingGroupId:
                    trainingSession?.trainingGroupId ?? undefined,
                })
              }
            >
              Create new athlete
            </IconButton>
            <IconButton
              icon={CheckCircle2}
              disabled={disabled}
              loading={disabled}
              form="TrainingSessionAttendanceForm"
              type="submit"
              title="Submit"
            >
              Save
            </IconButton>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
