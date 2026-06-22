import { api } from "@/utils/api";
import NiceModal, { useModal } from "@ebay/nice-modal-react";
import { Printer } from "lucide-react";
import { useState } from "react";
import { IconButton } from "../ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/Dialog";
import { Label } from "../ui/Label";
import { Switch } from "../ui/Switch";

const PrintStartberechtigungenDialog = ({
  squadId,
  athleteIds,
  signed = false,
}: {
  squadId: string;
  athleteIds: string[];
  signed?: boolean;
}) => {
  const modal = useModal();
  const [includeHealthDeclarations, setIncludeHealthDeclarations] =
    useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const { mutateAsync: printStartberechtigungen } =
    api.competition.printStartberechtigungen.useMutation();
  const { mutateAsync: printSignedStartberechtigungen, error } =
    api.competition.printSignedStartberechtigungen.useMutation();
  const { data: missingSignatures } =
    api.competition.getSignedExportAvailability.useQuery(
      { squadId, athleteIds },
      { enabled: signed },
    );

  const generatePdf = async () => {
    setIsGenerating(true);
    try {
      const { downloadUrl, fileName } = await (signed
        ? printSignedStartberechtigungen({
            squadId,
            athleteIds,
            includeHealthDeclarations,
          })
        : printStartberechtigungen({
            squadId,
            athleteIds,
            includeHealthDeclarations,
          }));
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = fileName;
      link.click();
      modal.remove();
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Dialog
      open={modal.visible}
      onOpenChange={(open) => {
        if (!open && !isGenerating) modal.remove();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {signed
              ? "Unterschriebene Startberechtigungen drucken"
              : "Blanko-Startberechtigungen drucken"}
          </DialogTitle>
          <DialogDescription>
            Erstellt eine gemeinsame PDF für {athleteIds.length} ausgewählte
            {athleteIds.length === 1 ? " Person" : " Personen"}.
          </DialogDescription>
        </DialogHeader>
        {signed && !!missingSignatures?.length && (
          <div className="rounded-md border border-amber-300 bg-amber-50 p-4 text-amber-950">
            <p className="font-medium">
              Noch keine freigegebenen Unterschriften:
            </p>
            <ul className="mt-2 list-disc pl-5 text-sm">
              {missingSignatures.map((athlete) => (
                <li key={athlete.id}>{athlete.name}</li>
              ))}
            </ul>
            <p className="mt-2 text-sm">
              Für diese Personen werden die vorausgefüllten Blanko-Dokumente
              eingefügt.
            </p>
          </div>
        )}
        <div className="flex items-center justify-between gap-4 rounded-md border p-4">
          <Label htmlFor="include-health-declarations">
            Selbsterklärungen zum Gesundheitszustand mit ausdrucken
          </Label>
          <Switch
            id="include-health-declarations"
            checked={includeHealthDeclarations}
            onCheckedChange={setIncludeHealthDeclarations}
            disabled={isGenerating}
          />
        </div>
        {error && <p className="text-sm text-destructive">{error.message}</p>}
        <DialogFooter>
          <IconButton
            icon={Printer}
            title="PDF erstellen"
            onClick={generatePdf}
            disabled={isGenerating}
            loading={isGenerating}
          >
            PDF erstellen
          </IconButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export const NicePrintStartberechtigungenDialog = NiceModal.create(
  PrintStartberechtigungenDialog,
);
