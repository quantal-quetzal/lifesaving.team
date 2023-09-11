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

export const TrainingSeriesDropdownMenu = ({
  children,
  trainingSeriesId,
}: {
  trainingSeriesId?: number;
  children: ReactNode;
}) => {
  const utils = api.useContext();
  const { mutateAsync: deleteTrainingSeries } =
    api.trainingSeries.delete.useMutation({
      onSettled: () => {
        utils.trainingSeries.invalidate();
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
                "Soll die Trainingsserie wirklich gelöscht werden? Bestehende Trainingseinheiten sind davon nicht betroffen und werden nicht gelöscht.",
              onConfirm: () => deleteTrainingSeries({ trainingSeriesId }),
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
