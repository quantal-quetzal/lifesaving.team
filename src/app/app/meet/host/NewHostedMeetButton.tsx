"use client";

import { NiceNewHostedMeetModal } from "@/client/components/hostedMeet/NewHostedMeetModal";
import { IconButton } from "@/client/components/ui/Button";
import NiceModal from "@ebay/nice-modal-react";
import { Plus } from "lucide-react";
import { redirect } from "next/navigation";
import { APP_MEET_HOST_EDIT } from "../../paths";

export const NewHostedMeetButton = () => (
  <IconButton
    icon={Plus}
    title="Neu"
    onClick={() =>
      NiceModal.show(NiceNewHostedMeetModal, {
        onCreated: (createdId: string) => {
          redirect(`${APP_MEET_HOST_EDIT}/${createdId}`);
        },
      })
    }
  >
    Anlegen
  </IconButton>
);
