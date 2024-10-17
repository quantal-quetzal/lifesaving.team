"use client";

import { APP_MEET_HOST_EDIT } from "@/app/app/paths";
import { NiceDeleteModal } from "@/client/components/general/modals/DeleteModal";
import { NiceNewHostedMeetModal } from "@/client/components/hostedMeet/NewHostedMeetModal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/client/components/ui/DropdownMenu";
import { toast } from "@/client/components/ui/useToast";
import { trpc } from "@/utils/api";
import NiceModal from "@ebay/nice-modal-react";
import {
  Copy,
  DoorClosed,
  DoorOpen,
  Eye,
  EyeOff,
  Pen,
  Trash,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { ParsedHostedMeet } from "../../../app/app/meet/host/hostedMeetUtils";

export const HostedMeetDropdownMenu = ({
  children,
  hostedMeet,
}: {
  children: ReactNode;
  hostedMeet: ParsedHostedMeet;
}) => {
  const router = useRouter();

  const utils = trpc.useUtils();
  const { mutateAsync: deleteHostedMeet } =
    trpc.meet.deleteHostedMeet.useMutation({
      onSettled: () => utils.meet.invalidate(),
    });
  const { mutateAsync: updateHostedMeet } =
    trpc.meet.updateHostedMeet.useMutation({
      onSettled: () => utils.meet.invalidate(),
    });

  const publish = async () => {
    const publishedAt = hostedMeet.publishedAt ? null : new Date();
    await updateHostedMeet({
      id: hostedMeet.id,
      publishedAt,
      publiclyListed: !!publishedAt,
    });

    toast({
      title: !!publishedAt ? "Veröffentlicht" : "Unveröffentlicht",
      description: !!publishedAt
        ? "Die Veranstaltung ist jetzt öffentlich sichtbar."
        : "Die Veranstaltung ist jetzt nicht mehr öffentlich sichtbar.",
    });

    return !!publishedAt;
  };

  const openRegistration = async () => {
    const registrationOpenAt = hostedMeet.registrationOpenAt
      ? null
      : new Date();
    try {
      await updateHostedMeet({
        id: hostedMeet.id,
        registrationOpenAt,
      });

      toast({
        title: !!registrationOpenAt
          ? "Meldung geöffnet"
          : "Meldung geschlossen",
        description: !!registrationOpenAt
          ? "Die Meldung zur Veranstaltung ist jetzt geöffnet."
          : "Die Meldung zur Veranstaltung ist jetzt geschlossen.",
      });

      return !!registrationOpenAt;
    } catch (err) {
      toast({
        title: "Fehler",
        description: (err as Error).message,
        variant: "destructive",
      });
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent>
        <Link href={`${APP_MEET_HOST_EDIT}/${hostedMeet.id}`}>
          <DropdownMenuItem>
            <Pen className="mr-2 h-4 w-4" />
            Bearbeiten
          </DropdownMenuItem>
        </Link>
        {!!hostedMeet.publishedAt ? (
          <DropdownMenuItem
            onClick={async () => {
              await publish();
            }}
          >
            <EyeOff className="mr-2 h-4 w-4" />
            Unveröffentlichen
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem
            onClick={async () => {
              await publish();
            }}
          >
            <Eye className="mr-2 h-4 w-4" />
            Veröffentlichen
          </DropdownMenuItem>
        )}
        {!!hostedMeet.registrationOpenAt ? (
          <DropdownMenuItem
            onClick={async () => {
              await openRegistration();
            }}
          >
            <DoorClosed className="mr-2 h-4 w-4" />
            Meldung schließen
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem
            onClick={async () => {
              await openRegistration();
            }}
          >
            <DoorOpen className="mr-2 h-4 w-4" />
            Meldung öffnen
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          onClick={() => {
            NiceModal.show(NiceNewHostedMeetModal, {
              onCreated: (createdId: string) => {
                router.push(`${APP_MEET_HOST_EDIT}/${createdId}`);
              },
              template: hostedMeet.wettkampf,
            });
          }}
        >
          <Copy className="mr-2 h-4 w-4" />
          Duplizieren
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => {
            NiceModal.show(NiceDeleteModal, {
              title: "Veranstaltung löschen",
              description: `Soll die Veranstaltung '${hostedMeet.wettkampf.name}' wirklich gelöscht werden?`,
              onConfirm: async () => {
                await deleteHostedMeet({ id: hostedMeet.id });
                toast({
                  title: "Gelöscht",
                  description: "Die Veranstaltung wurde erfolgreich gelöscht.",
                  forceMount: true,
                });
              },
            });
          }}
        >
          <div className="flex items-center text-destructive">
            <Trash className="mr-2 h-4 w-4" />
            Löschen
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
