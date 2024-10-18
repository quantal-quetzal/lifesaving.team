import { api } from "@/utils/api";
import NiceModal from "@ebay/nice-modal-react";
import { Archive } from "lucide-react";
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

const makeFilenameFriendly = (filename: string) => {
  return filename
    .replace(/[^a-z0-9]/gi, "-") // replace non-alphanumeric characters with a dash
    .replace(/-+/g, "-") // replace multiple dashes with a single dash
    .replace(/^-|-$/g, ""); // remove leading or trailing dashes
};

export const AthleteDropdownMenu = ({
  children,
  athleteId,
}: {
  athleteId?: string;
  children: ReactNode;
}) => {
  const utils = api.useUtils();

  const [open, setOpen] = useState(false);

  const { mutateAsync: printStartberechtigungMutation } =
    api.athlete.printStartberechtigung.useMutation();

  const { data: athlete } = api.athlete.getById.useQuery(
    { id: athleteId! },
    {
      enabled: open && !!athleteId,
      cacheTime: Infinity,
      staleTime: Infinity,
    },
  );
  const { mutateAsync: updateAthlete } = api.athlete.update.useMutation({
    onSettled: () => utils.athlete.invalidate(),
  });

  const printStartberechtigung = async () => {
    if (!athlete) return;

    const { downloadUrl } = await printStartberechtigungMutation({
      athleteId: athlete.id,
    });

    // Trigger the browser to download the PDF
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.target = "_blank";
    link.download = `startberechtigung-${makeFilenameFriendly(
      athlete?.name,
    )}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
            onClick={async () => {
              await printStartberechtigung();
            }}
          >
            Startberechtigung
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
