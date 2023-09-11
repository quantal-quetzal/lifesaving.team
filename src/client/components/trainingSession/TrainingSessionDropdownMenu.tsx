import { api } from "@/utils/api";
import NiceModal from "@ebay/nice-modal-react";
import { Trash } from "lucide-react";
import { ReactNode } from "react";
import { NiceDeleteModal } from "../general/modals/DeleteModal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../shadcn/DropdownMenu";

export const TrainingSessionDropdownMenu = ({
  children,
  trainingSeriesId,
}: {
  trainingSeriesId?: number;
  children: ReactNode;
}) => {
  const utils = api.useContext();
  const { mutateAsync: deleteTrainingSession } =
    api.trainingSeries.delete.useMutation({
      onSettled: () => {
        utils.trainingSession.invalidate();
      },
    });

  if (!trainingSeriesId) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem
          onClick={() =>
            NiceModal.show(NiceDeleteModal, {
              title: "Wirklich löschen?",
              description:
                "Soll die Trainingseinheit wirklich gelöscht werden?",
              onConfirm: () => deleteTrainingSession({ trainingSeriesId }),
            })
          }
        >
          <>
            <Trash className="mr-2 h-4 w-4" />
            <span>Löschen</span>
          </>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
