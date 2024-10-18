import { StyledForm } from "@/client/components/general/StyledForm";
import { IconButton } from "@/client/components/ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
} from "@/client/components/ui/Dialog";
import { Input } from "@/client/components/ui/Input";
import { Label } from "@/client/components/ui/Label";
import { api } from "@/utils/api";
import NiceModal, { useModal } from "@ebay/nice-modal-react";
import { Pen } from "lucide-react";

const NewCompetitionSquadDialog = ({}: {}) => {
  const modal = useModal();

  const utils = api.useUtils();
  const {
    mutateAsync: createCompetitionSquad,
    isLoading: createCompetitionSquadIsLoading,
  } = api.competition.createCompetitionSquad.useMutation({
    onSettled: () => utils.competition.getAllCompetitionSquads.invalidate(),
  });

  return (
    <Dialog
      open={modal.visible}
      onOpenChange={(open) => {
        if (!open) modal.remove();
      }}
    >
      <DialogContent>
        <DialogHeader>Neue Kaderliste anlegen</DialogHeader>
        <DialogDescription></DialogDescription>
        <StyledForm
          className="flex flex-col gap-4"
          id={`createCompetitionSquadForm`}
          onSubmit={async (e) => {
            e.preventDefault();
            const target = e.target as HTMLFormElement;
            const formData = new FormData(target);
            const name = formData.get("name") as string;
            const year = Number(formData.get("year"));
            await createCompetitionSquad({ name, year });
            modal.remove();
          }}
        >
          <Label className="flex flex-col gap-2">
            {`Name des Kaders`}
            <Input
              name="name"
              className="w-full"
              defaultValue={"Wettkampfkaderliste"}
            />
          </Label>
          <Label className="flex flex-col gap-2">
            {`Wettkampfjahr`}
            <Input
              name="year"
              className="w-full"
              type="number"
              defaultValue={new Date().getFullYear()}
            />
          </Label>
        </StyledForm>
        <DialogFooter>
          <IconButton
            icon={Pen}
            disabled={createCompetitionSquadIsLoading}
            loading={createCompetitionSquadIsLoading}
            form={`createCompetitionSquadForm`}
            type="submit"
            title="Anlegen"
          >
            Anlegen
          </IconButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export const NiceNewCompetitionSquadDialog = NiceModal.create(
  NewCompetitionSquadDialog,
);
