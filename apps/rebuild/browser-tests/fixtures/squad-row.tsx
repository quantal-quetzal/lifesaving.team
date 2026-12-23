import { createRoot } from "react-dom/client";
import "../../src/styles.css";
import { SquadMemberRow } from "@/features/squads/SquadMemberRow";
import { Table, TableBody, TableHeader, TableHead, TableRow } from "@/components/ui/table";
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
  passportPhotoUrl: "/demo/athlete-photo.jpg",
  passportPhotoStorageId: null,
} as Athlete;
const certificate = {
  certificate: { type: "DRSA Silber", date: "2026-12-01" },
  combinedExercise: null,
} as ReturnType<typeof import("@/features/athletes/startAuthorization").findStartAuthorizationCertificate>;
const output = document.querySelector("#result")!;

createRoot(document.querySelector("#root")!).render(
  <Table aria-label="Kader-Mitglieder">
    <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Geburtsdatum</TableHead><TableHead>Unterschriften</TableHead><TableHead>Unterlagen (2027)</TableHead><TableHead><span className="sr-only">Aktionen</span></TableHead></TableRow></TableHeader>
    <TableBody><SquadMemberRow
    athlete={athlete}
    selected={false}
    selectionDisabled={false}
    signaturePending={false}
    qualifyingCertificate={certificate}
    healthDeclaration={null}
    profileChecks={{ addressComplete: true, organizationEntryDateSet: true }}
    photoAvailable
    packet={{ status: "SIGNING", requiresGuardian: false }}
    athleteSigned={false}
    guardianSigned={false}
    onSelect={() => {}}
    onOpen={() => { output.textContent = "Athlet geöffnet"; }}
    onEdit={() => { output.textContent = "Angaben bearbeiten"; }}
    onDownloadPdf={() => { output.textContent = "PDF-Aktion"; }}
    onCreateSignatureLink={() => { output.textContent = "Signaturlink-Aktion"; }}
    /></TableBody>
  </Table>,
);
