import { OrganizationAdministration } from "@/features/organizations/OrganizationAdministration";
import { OverviewPage } from "@/features/workspace/OverviewPage";
import type { Id } from "../../convex/_generated/dataModel";
import { getFunctionName } from "convex/server";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { SquadsPage } from "@/features/squads/SquadsPage";
import { AthletesPage } from "@/features/athletes/AthletesPage";
import { AthleteDetailsPage } from "@/features/athletes/AthleteDetailsPage";
import { useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/styles.css";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
  address: {
    addressLine1: "Musterweg 1",
    addressLine2: "",
    zipCode: "12345",
    city: "Wettringen",
    country: "DE",
  },
  organizationEntryDate: "2010-01-01",
  passportPhotoUrl: null,
  passportPhotoStorageId: null,
} as Athlete;
const output = document.querySelector("#result")!;

export function Fixture() {
  const [dialogOpen, setDialogOpen] = useState(false);
  return (
    <>
      <Table layout="members" aria-label="Kader-Mitglieder">
        <TableHeader>
          <TableRow>
            <TableHead>Auswahl</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Unterschriften</TableHead>
            <TableHead>Unterlagen (2027)</TableHead>
            <TableHead>
              <span className="sr-only">Aktionen</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <SquadMemberRow
            athlete={athlete}
            selected={false}
            selectionDisabled={false}
            signaturePending={false}
            qualifyingCertificate={null}
            missing={["Passfoto", "Abzeichen", "Gesundheitserklärung"]}
            packet={{ status: "SIGNING", requiresGuardian: false }}
            athleteSigned={false}
            guardianSigned={false}
            onSelect={() => {}}
            onOpen={() => {
              output.textContent = "Athlet geöffnet";
            }}
            onCompleteRequirements={() => setDialogOpen(true)}
            onDownloadPdf={() => {
              output.textContent = "PDF-Aktion";
            }}
            onCreateSignatureLink={() => {
              output.textContent = "Signaturlink-Aktion";
            }}
          />
        </TableBody>
      </Table>
      {dialogOpen && (
        <AthleteRequirementDialog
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
        />
      )}
    </>
  );
}

const client = new ConvexReactClient("http://127.0.0.1:3210");
const people = [
  "Lena Groß",
  "Jonas Alexander von Falkenstein",
  "Timo Berger",
  "Kim Schulze",
].map((name, i) => ({ ...athlete, id: "p" + i, name }));
const packets = ["READY_FOR_REVIEW", "AWAITING_SIGNATURES", "APPROVED"].map(
  (status, i) => ({
    status,
    id: "s" + i,
    athleteId: people[i].id,
    athleteName: people[i].name,
    revision: 1,
    canReview: true,
    expiresAt: Date.UTC(2027, 4, 22),
    requiresGuardian: i === 1,
    signatures:
      i === 1 ? [] : [{ role: "ATHLETE", signerName: people[i].name }],
  }),
);
const resources = {
  venues: [],
  changes: [],
  catalog: { all: { fins: "Flossen" }, active: { fins: "Flossen" } },
};
client.watchQuery = (ref) => ({
  localQueryResult: () =>
    getFunctionName(ref) === "schedule:organizationResources"
      ? resources
      : packets,
  onUpdate: () => () => {},
  journal: () => undefined,
  localQueryLogs: () => undefined,
});
const yes = () => true;
function Directory() {
  const [selected, setSelected] = useState<string | null>("squad");
  const [person, open] = useState<string>();
  const [ids, setIds] = useState(people.slice(0, 3).map((p) => p.id));
  const organizationId = athlete.organizationId;
  const list = location.search.includes("athletes");
  if (person)
    return (
      <AthleteDetailsPage
        athlete={people.find((p) => p.id === person)!}
        organizationId={organizationId}
        certificates={[
          {
            id: "cert",
            organizationId,
            athleteId: person,
            type: "DRSA Silber",
            date: "2025-01-15",
            examLocation: "Hallenbad",
            examinerId: null,
          },
        ]}
        examiners={[]}
        healthDeclarations={[
          {
            id: "health",
            organizationId,
            athleteId: person,
            signedAt: "2026-02-01",
            fileUrl: "",
            fileName: "Gesundheit.pdf",
            mimeType: "application/pdf",
          },
        ]}
        onSaveCertificate={yes}
        onDeleteCertificate={yes}
        onSaveExaminer={yes}
        onDeleteExaminer={yes}
        onSaveHealthDeclaration={yes}
        onDeleteHealthDeclaration={yes}
        onBack={() => open(undefined)}
        backLabel={list ? "Athlet:innen" : "Kader"}
        canAccessSignedDocuments={false}
        onSavePhoto={yes}
        onUpdate={yes}
      />
    );
  if (location.search.includes("org")) {
    const createdBy = "user" as Id<"users">,
      org = organizationId as Id<"organizations">;
    return (
      <OrganizationAdministration
        organization={{
          _id: org,
          _creationTime: 1,
          landesverband: "Westfalen",
          name: "Ortsgruppe",
          bezirk: "Bezirk",
          gliederung: "Ort",
          createdAt: 1,
          createdBy,
        }}
        role="ADMIN"
        members={[
          {
            _id: "m" as Id<"memberships">,
            userId: createdBy,
            email: "vorname.nachname@schwimmverein.example",
            role: "COACH",
          },
        ]}
        invitations={[
          {
            _id: "inv" as Id<"invitations">,
            _creationTime: 1,
            createdAt: 1,
            createdBy,
            organizationId: org,
            token: "fixture-example",
            expiresAt: Date.UTC(2031, 1, 1),
          },
        ]}
      />
    );
  }
  if (location.search.includes("home"))
    return (
      <OverviewPage
        organizationId={organizationId}
        athletes={people}
        certificates={[]}
        squads={[]}
        memberships={[]}
        onOpenAthlete={open}
      />
    );
  if (list)
    return (
      <AthletesPage
        athletes={people}
        onSelectAthlete={open}
        onSetArchived={yes}
        onCreateAthlete={yes}
      />
    );
  return (
    <SquadsPage
      organizationId={organizationId}
      organization={{
        id: organizationId,
        name: "Verein",
        landesverband: "Westfalen",
        isPersonal: false,
        bezirk: "Bezirk",
        gliederung: "Ort",
      }}
      athletes={people}
      year={2027}
      memberships={ids.map((athleteId) => ({
        organizationId,
        squadId: "squad",
        athleteId,
      }))}
      squads={[
        {
          id: "squad",
          organizationId,
          name: "Landesmeisterschaften",
          year: 2027,
        },
      ]}
      certificates={[]}
      examiners={[]}
      healthDeclarations={[]}
      onSaveSquad={yes}
      onDeleteSquad={yes}
      onAddMembers={(_, extra) => {
        setIds([...ids, ...extra]);
        return true;
      }}
      onRemoveMembers={(_, removed) => {
        setIds(ids.filter((id) => !removed.includes(id)));
        return true;
      }}
      onOpenAthlete={open}
      initialSelectedSquadId={selected}
      onSelectionChange={setSelected}
      onYearChange={yes}
      onUpdateAthlete={yes}
      onSaveCertificate={yes}
      onSaveAthletePhoto={yes}
      onSaveHealthDeclaration={yes}
    />
  );
}
createRoot(document.querySelector("#root")!).render(
  location.search ? (
    <ConvexProvider client={client}>
      <Directory />
    </ConvexProvider>
  ) : (
    <Fixture />
  ),
);
