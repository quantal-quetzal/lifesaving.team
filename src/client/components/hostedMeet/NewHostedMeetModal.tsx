"use client";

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
import { Wettkampf } from "@/server/competitions/competitionSchema";
import { trpc } from "@/utils/api";
import NiceModal, { useModal } from "@ebay/nice-modal-react";
import { Pen } from "lucide-react";
import { useState } from "react";
import { DateInput } from "../DateInput";

const NewHostedMeetModal = ({
  template,
  onCreated,
}: {
  template?: Wettkampf;
  onCreated: (createdId: string) => void;
}) => {
  const modal = useModal();

  const [name, setName] = useState("");
  const [startDatum, setStartDatum] = useState(new Date());

  const utils = trpc.useUtils();
  const {
    mutateAsync: createHostedMeet,
    isLoading: createHostedMeetIsLoading,
  } = trpc.meet.createHostedMeet.useMutation({
    onSettled: () => {
      utils.meet.invalidate();
    },
  });

  return (
    <Dialog
      open={modal.visible}
      onOpenChange={(open) => {
        if (!open) modal.remove();
      }}
    >
      <DialogContent>
        <DialogHeader>Neue Veranstaltung anlegen</DialogHeader>
        <DialogDescription>
          Jede Veranstaltung benötigt mindestens einen Namen und ein Datum. Du
          kannst diese Angaben natürlich später noch ändern.
        </DialogDescription>
        <StyledForm
          id={`createHostedMeet`}
          onSubmit={async (e) => {
            e.preventDefault();
            const createdId = await createHostedMeet({
              name,
              startDatum,
              template,
            });
            modal.remove();
            onCreated(createdId);
          }}
        >
          <div className="space-y-2">
            <Label>
              {`Name der Veranstaltung`}
              <Input
                name="name"
                className="w-full"
                value={name}
                onChange={(n) => setName(n.currentTarget.value ?? "")}
              />
            </Label>
          </div>
          <div className="space-y-2">
            <Label>
              {`(Start-)Datum`}
              <DateInput
                value={startDatum}
                onChange={(d) => setStartDatum(d ? d : new Date())}
                name="year"
                className="w-full"
              />
            </Label>
          </div>
        </StyledForm>
        <DialogFooter>
          <IconButton
            icon={Pen}
            disabled={createHostedMeetIsLoading}
            loading={createHostedMeetIsLoading}
            form={`createHostedMeet`}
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

export const NiceNewHostedMeetModal = NiceModal.create(NewHostedMeetModal);
