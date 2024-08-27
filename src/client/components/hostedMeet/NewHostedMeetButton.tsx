"use client";

import { NiceNewHostedMeetModal } from "@/client/components/hostedMeet/NewHostedMeetModal";
import { IconButton } from "@/client/components/ui/Button";
import NiceModal from "@ebay/nice-modal-react";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { APP_MEET_HOST_EDIT } from "../../../app/app/paths";

export const NewHostedMeetButton = () => {
  const router = useRouter();

  return (
    <IconButton
      icon={Plus}
      title="Neu"
      onClick={() =>
        NiceModal.show(NiceNewHostedMeetModal, {
          onCreated: (createdId: string) => {
            router.push(`${APP_MEET_HOST_EDIT}/${createdId}`);
          },
        })
      }
    >
      Anlegen
    </IconButton>
  );
};
