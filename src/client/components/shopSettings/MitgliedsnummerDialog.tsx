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

const MitgliedsnummerDialog = ({
  preset,
  customerId,
  customerName,
}: {
  preset?: string | null;
  customerId: bigint;
  customerName: string;
}) => {
  const modal = useModal();

  const {
    mutateAsync: updateMitgliedsnummer,
    isLoading: updateMitgliedsnummerIsLoading,
  } = api.shopSettings.setCustomerDlrgManagerMembershipNumber.useMutation();

  return (
    <Dialog
      open={modal.visible}
      onOpenChange={(open) => {
        if (!open) modal.remove();
      }}
    >
      <DialogContent>
        <DialogHeader>Mitgliedsnummer eintragen</DialogHeader>
        <DialogDescription></DialogDescription>
        <StyledForm
          id={`mitgliedsnummer_form_${customerId}`}
          onSubmit={async (e) => {
            e.preventDefault();
            const target = e.target as HTMLFormElement;
            const formData = new FormData(target);
            const mitgliedsnummer = formData.get("mitgliedsnummer") as string;
            await updateMitgliedsnummer({
              customerId,
              dlrgManagerMembershipNumber: mitgliedsnummer,
            });
            modal.remove();
          }}
        >
          <Label>
            {`${customerName}`}
            <Input
              name="mitgliedsnummer"
              defaultValue={preset ?? undefined}
              className="w-full"
            />
          </Label>
        </StyledForm>
        <DialogFooter>
          <IconButton
            icon={Pen}
            disabled={updateMitgliedsnummerIsLoading}
            loading={updateMitgliedsnummerIsLoading}
            form={`mitgliedsnummer_form_${customerId}`}
            type="submit"
            title="Speichern"
          >
            Speichern
          </IconButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export const NiceMitgliedsnummerDialog = NiceModal.create(
  MitgliedsnummerDialog,
);
