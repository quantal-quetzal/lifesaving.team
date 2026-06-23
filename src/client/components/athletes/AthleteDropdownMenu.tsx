import { api } from "@/utils/api";
import NiceModal from "@ebay/nice-modal-react";
import {
  Archive,
  FileCheck2,
  FileSignature,
  Printer,
} from "lucide-react";
import { ReactNode, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/DropdownMenu";
import { NewCertificateDialog } from "./NewCertificateDialog";
import { NiceNewContactDialog } from "./NewContactDialog";
import { NewPerformanceDialog } from "./NewPerformanceDialog";
import { NicePrintStartberechtigungenDialog } from "../squads/PrintStartberechtigungenDialog";
import { NiceSignaturePacketsDialog } from "../squads/SignaturePacketsDialog";

export const AthleteDropdownMenu = ({
  children,
  athleteId,
  squadId,
}: {
  athleteId?: string;
  squadId?: string;
  children: ReactNode;
}) => {
  const utils = api.useUtils();

  const [open, setOpen] = useState(false);

  const { data: athlete } = api.athlete.getById.useQuery(
    { id: athleteId! },
    {
      enabled: open && !!athleteId,
      cacheTime: Infinity,
      staleTime: Infinity,
    },
  );
  const { data: latestCompetitionSquad } =
    api.athlete.getLatestCompetitionSquad.useQuery(
      { athleteId: athleteId! },
      {
        enabled: open && !!athleteId && !squadId,
        staleTime: 60_000,
      },
    );
  const { mutateAsync: updateAthlete } = api.athlete.update.useMutation({
    onSettled: () => utils.athlete.invalidate(),
  });

  const showStartberechtigungDialog = (signed = false) => {
    const contextSquadId = squadId ?? latestCompetitionSquad?.id;
    if (!contextSquadId || !athlete) return;
    NiceModal.show(NicePrintStartberechtigungenDialog, {
      squadId: contextSquadId,
      athleteIds: [athlete.id],
      signed,
    });
  };

  const showSignaturePacketsDialog = (publishImmediately = false) => {
    const contextSquadId = squadId ?? latestCompetitionSquad?.id;
    if (!contextSquadId || !athlete) return;
    NiceModal.show(NiceSignaturePacketsDialog, {
      squadId: contextSquadId,
      athleteIds: [athlete.id],
      publishImmediately,
    });
  };

  const [newCertificateDialogOpen, setNewCertificateDialogOpen] =
    useState(false);
  const [newPerformanceDialogOpen, setNewPerformanceDialogOpen] =
    useState(false);

  if (!athleteId) return null;

  return (
    <>
      <NewCertificateDialog
        open={newCertificateDialogOpen}
        setOpen={setNewCertificateDialogOpen}
        athleteId={athleteId}
      />
      <NewPerformanceDialog
        open={newPerformanceDialogOpen}
        setOpen={setNewPerformanceDialogOpen}
        athleteId={athleteId}
      />
      <DropdownMenu open={open} onOpenChange={(open) => setOpen(open)}>
        <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem
            disabled={!squadId && !latestCompetitionSquad}
            onClick={() => showStartberechtigungDialog(false)}
          >
            <Printer className="mr-2 h-4 w-4" />
            Blanko-Startberechtigungen drucken ...
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={!squadId && !latestCompetitionSquad}
            onClick={() => showStartberechtigungDialog(true)}
          >
            <FileCheck2 className="mr-2 h-4 w-4" />
            Unterschriebene Startberechtigungen drucken ...
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={!squadId && !latestCompetitionSquad}
            onClick={() => showSignaturePacketsDialog(true)}
          >
            <FileSignature className="mr-2 h-4 w-4" />
            Zur Unterschrift veröffentlichen ...
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={!squadId && !latestCompetitionSquad}
            onClick={() => showSignaturePacketsDialog(false)}
          >
            <FileSignature className="mr-2 h-4 w-4" />
            Unterschriften verwalten ...
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setNewCertificateDialogOpen(true)}>
            Abzeichen eintragen
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={async () =>
              await updateAthlete({
                id: athleteId,
                archived: !athlete?.archived,
              })
            }
          >
            <div className="flex flex-row w-full items-center justify-between">
              {!!athlete?.archived ? "aktivieren" : "archivieren"}
              <Archive className="w-3" />
            </div>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setNewPerformanceDialogOpen(true)}>
            Leistung eintragen
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              NiceModal.show(NiceNewContactDialog, {
                athleteId,
              })
            }
          >
            Kontakt hinzufügen
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};
