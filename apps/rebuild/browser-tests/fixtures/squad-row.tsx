import { useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/styles.css";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SquadMemberRow } from "@/features/squads/SquadMemberRow";
import { AthleteRequirementDialog } from "@/features/squads/AthleteRequirementDialog";
import type { Athlete } from "@/features/athletes/model";

const athlete = {
  id: "athlete-1",
  organizationId: "organization-1",
  name: "Felix Gehring",
  firstName: "Felix",
  lastName: "Gehring",
  dateOfBirth: "1986-09-16",
  gender: "MALE",
  archived: false,
  address: { addressLine1: "Musterweg 1", addressLine2: "", zipCode: "12345", city: "Wettringen", country: "DE" },
  organizationEntryDate: "2010-01-01",
  passportPhotoUrl: null,
  passportPhotoStorageId: null,
} as Athlete;
const output = document.querySelector("#result")!;

export function Fixture() {
  const [dialogOpen, setDialogOpen] = useState(false);
  return <>
    <Table aria-label="Kader-Mitglieder">
      <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Geburtsdatum</TableHead><TableHead>Unterschriften</TableHead><TableHead>Unterlagen (2027)</TableHead><TableHead><span className="sr-only">Aktionen</span></TableHead></TableRow></TableHeader>
      <TableBody><SquadMemberRow
        athlete={athlete}
        selected={false}
        selectionDisabled={false}
        signaturePending={false}
        qualifyingCertificate={null}
        healthDeclaration={null}
        profileChecks={{ addressComplete: true, organizationEntryDateSet: true }}
        photoAvailable={false}
        packet={{ status: "SIGNING", requiresGuardian: false }}
        athleteSigned={false}
        guardianSigned={false}
        onSelect={() => {}}
        onOpen={() => { output.textContent = "Athlet geöffnet"; }}
        onCompleteRequirements={() => setDialogOpen(true)}
        onDownloadPdf={() => { output.textContent = "PDF-Aktion"; }}
        onCreateSignatureLink={() => { output.textContent = "Signaturlink-Aktion"; }}
      /></TableBody>
    </Table>
    {dialogOpen && <AthleteRequirementDialog
      athlete={athlete}
      addressComplete
      examiners={[]}
      hasCertificate={false}
      hasHealthDeclaration={false}
      onOpenChange={setDialogOpen}
      onSaveProfile={() => true}
      onSavePhoto={() => true}
      onSaveCertificate={() => true}
      onSaveHealthDeclaration={() => true}
      open
      year={2027}
    />}
  </>;
}

createRoot(document.querySelector("#root")!).render(<Fixture />);
