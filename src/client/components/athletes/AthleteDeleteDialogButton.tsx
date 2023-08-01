import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/client/components/shadcn/AlertDialog";
import { api } from "@/utils/api";
import { Trash } from "lucide-react";
import { useRouter } from "next/router";
import { IconButton } from "../shadcn/Button";

export const AthleteDeleteDialogButton = ({
  athleteId,
}: {
  athleteId?: number;
}) => {
  const utils = api.useContext();
  const { mutateAsync: deleteAthlete, isLoading } =
    api.athlete.delete.useMutation({
      onSettled: () => utils.athlete.invalidate(),
    });
  const router = useRouter();

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <IconButton variant="destructive" icon={Trash} title="Delete">
          Delete
        </IconButton>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            By confirming you will permanently delete this athlete from the
            database.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={!athleteId || isLoading}
            onClick={async () => {
              if (athleteId) {
                await deleteAthlete({ id: athleteId });
                router.replace("/athlete");
              }
            }}
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
