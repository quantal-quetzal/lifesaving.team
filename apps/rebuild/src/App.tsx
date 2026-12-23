import { useState } from "react";
import { Toaster } from "@/components/ui/sonner";
import type {
  AthleteCertificate,
  Athlete,
  AthleteAddress,
  CertificateExaminer,
  CertificateType,
  AthleteGender,
} from "@/features/athletes/model";
import type {
  CompetitionSquad,
  SquadMembership,
} from "@/features/squads/model";
import {
  addDemoSquadMembers,
  deleteDemoSquad,
  removeDemoSquadMembers,
  saveDemoSquad,
} from "@/features/squads/squadState";
import {
  deleteDemoCertificate,
  deleteDemoExaminer,
  saveDemoCertificate,
  saveDemoExaminer,
} from "@/features/athletes/certificateState";
import {
  addDemoAthlete,
  updateDemoAthletePhoto,
  getOrganizationAthletes,
  setDemoAthleteArchived,
  updateDemoAthlete,
} from "@/features/athletes/athleteState";
import {
  deleteDemoHealthDeclaration,
  saveDemoHealthDeclaration,
} from "@/features/athletes/healthDeclarationState";
import type {
  AthleteHealthDeclaration,
  HealthDeclarationMimeType,
} from "@/features/athletes/healthDeclarationModel";
import { DemoWorkspace } from "@/features/demo/DemoWorkspace";
import {
  DEMO_ATHLETES,
  DEMO_CERTIFICATES,
  DEMO_EXAMINERS,
  DEMO_ORGANIZATION_ID,
  DEMO_ORGANIZATIONS,
  DEMO_SQUAD_MEMBERSHIPS,
  DEMO_SQUADS,
} from "@/features/demo/demoData";
import { LandingPage } from "@/features/landing/LandingPage";
import type {
  Landesverband,
  OrganizationAccess,
} from "@/features/organizations/model";
import {
  createDemoOrganization,
  getActiveOrganization,
  resolveOrganizationSelection,
} from "@/features/organizations/organizationState";

function App() {
  const [demoSignedIn, setDemoSignedIn] = useState(false);
  const [organizations, setOrganizations] =
    useState<OrganizationAccess[]>(DEMO_ORGANIZATIONS);
  const [athletes, setAthletes] = useState<Athlete[]>(DEMO_ATHLETES);
  const [certificates, setCertificates] =
    useState<AthleteCertificate[]>(DEMO_CERTIFICATES);
  const [examiners, setExaminers] =
    useState<CertificateExaminer[]>(DEMO_EXAMINERS);
  const [healthDeclarations, setHealthDeclarations] = useState<
    AthleteHealthDeclaration[]
  >([]);
  const [squads, setSquads] = useState<CompetitionSquad[]>(DEMO_SQUADS);
  const [squadMemberships, setSquadMemberships] = useState<SquadMembership[]>(
    DEMO_SQUAD_MEMBERSHIPS,
  );
  const [activeOrganizationId, setActiveOrganizationId] = useState<
    string | null
  >(DEMO_ORGANIZATION_ID);
  const activeOrganization = getActiveOrganization(
    organizations,
    activeOrganizationId,
  );

  function changeOrganization(requestedId: string) {
    setActiveOrganizationId((currentId) =>
      resolveOrganizationSelection(organizations, requestedId, currentId),
    );
  }

  function addOrganization(
    name: string,
    landesverband: Landesverband,
    bezirk: string,
    gliederung: string,
  ): boolean {
    const id = crypto.randomUUID();
    const updatedOrganizations = createDemoOrganization(
      organizations,
      name,
      landesverband,
      bezirk,
      gliederung,
      id,
    );
    if (!updatedOrganizations) return false;

    setOrganizations(updatedOrganizations);
    setActiveOrganizationId(id);
    return true;
  }

  function addAthlete(
    name: string,
    dateOfBirth: string | null,
    gender: AthleteGender,
  ): boolean {
    if (!activeOrganization) return false;
    const updatedAthletes = addDemoAthlete(
      athletes,
      activeOrganization.organization.id,
      name,
      dateOfBirth,
      gender,
      crypto.randomUUID(),
    );
    if (!updatedAthletes) return false;

    setAthletes(updatedAthletes);
    return true;
  }

  function editAthlete(
    athleteId: string,
    name: string,
    dateOfBirth: string | null,
    gender: AthleteGender,
    address: AthleteAddress | null,
    organizationEntryDate: string | null,
  ): boolean {
    if (!activeOrganization) return false;
    const updatedAthletes = updateDemoAthlete(
      athletes,
      activeOrganization.organization.id,
      athleteId,
      name,
      dateOfBirth,
      gender,
      address,
      organizationEntryDate,
    );
    if (!updatedAthletes) return false;

    setAthletes(updatedAthletes);
    return true;
  }

  function setAthleteArchived(athleteId: string, archived: boolean): boolean {
    if (!activeOrganization) return false;
    const updated = setDemoAthleteArchived(
      athletes,
      activeOrganization.organization.id,
      athleteId,
      archived,
    );
    if (!updated) return false;
    setAthletes(updated);
    return true;
  }

  function saveAthletePhoto(
    athleteId: string,
    photoUrl: string | null,
    mimeType: Athlete["passportPhotoMimeType"],
  ): boolean {
    if (!activeOrganization) return false;
    const updatedAthletes = updateDemoAthletePhoto(
      athletes,
      activeOrganization.organization.id,
      athleteId,
      photoUrl,
      mimeType,
    );
    if (!updatedAthletes) return false;

    setAthletes(updatedAthletes);
    return true;
  }

  function saveHealthDeclaration(
    athleteId: string,
    id: string,
    signedAt: string,
    file: {
      fileUrl: string;
      fileName: string;
      mimeType: HealthDeclarationMimeType;
    },
  ): boolean {
    if (!activeOrganization) return false;
    const previous = healthDeclarations.find((item) => item.id === id);
    const updated = saveDemoHealthDeclaration(
      healthDeclarations,
      athletes,
      activeOrganization.organization.id,
      athleteId,
      id,
      signedAt,
      file.fileUrl,
      file.fileName,
      file.mimeType,
    );
    if (!updated) return false;

    setHealthDeclarations(updated);
    if (
      previous?.fileUrl !== file.fileUrl &&
      previous?.fileUrl.startsWith("blob:")
    ) {
      URL.revokeObjectURL(previous.fileUrl);
    }
    return true;
  }

  function removeHealthDeclaration(
    athleteId: string,
    declarationId: string,
  ): boolean {
    if (!activeOrganization) return false;
    const previous = healthDeclarations.find(
      (item) =>
        item.id === declarationId &&
        item.athleteId === athleteId &&
        item.organizationId === activeOrganization.organization.id,
    );
    const updated = deleteDemoHealthDeclaration(
      healthDeclarations,
      activeOrganization.organization.id,
      athleteId,
      declarationId,
    );
    if (!updated || !previous) return false;

    setHealthDeclarations(updated);
    if (previous.fileUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previous.fileUrl);
    }
    return true;
  }

  function saveCertificate(
    athleteId: string,
    id: string,
    type: CertificateType,
    date: string,
    location: string,
    examinerId: string | null,
  ): boolean {
    if (!activeOrganization) return false;
    if (
      !athletes.some(
        (athlete) =>
          athlete.id === athleteId &&
          athlete.organizationId === activeOrganization.organization.id,
      )
    )
      return false;
    const updated = saveDemoCertificate(
      certificates,
      examiners,
      activeOrganization.organization.id,
      athleteId,
      id,
      type,
      date,
      location,
      examinerId,
    );
    if (!updated) return false;
    setCertificates(updated);
    return true;
  }

  function removeCertificate(
    athleteId: string,
    certificateId: string,
  ): boolean {
    if (!activeOrganization) return false;
    const updated = deleteDemoCertificate(
      certificates,
      activeOrganization.organization.id,
      athleteId,
      certificateId,
    );
    if (!updated) return false;
    setCertificates(updated);
    return true;
  }

  function saveExaminer(
    id: string,
    name: string,
    licenseNumber: string,
  ): boolean {
    if (!activeOrganization) return false;
    const updated = saveDemoExaminer(
      examiners,
      activeOrganization.organization.id,
      id,
      name,
      licenseNumber,
    );
    if (!updated) return false;
    setExaminers(updated);
    return true;
  }

  function removeExaminer(id: string): boolean {
    if (!activeOrganization) return false;
    const updated = deleteDemoExaminer(
      examiners,
      certificates,
      activeOrganization.organization.id,
      id,
    );
    if (!updated) return false;
    setExaminers(updated);
    return true;
  }

  function saveSquad(id: string, name: string, year: number): boolean {
    if (!activeOrganization) return false;
    const updated = saveDemoSquad(
      squads,
      activeOrganization.organization.id,
      id,
      name,
      year,
    );
    if (!updated) return false;
    setSquads(updated);
    return true;
  }

  function removeSquad(id: string): boolean {
    if (!activeOrganization) return false;
    const updated = deleteDemoSquad(
      squads,
      squadMemberships,
      activeOrganization.organization.id,
      id,
    );
    if (!updated) return false;
    setSquads(updated.squads);
    setSquadMemberships(updated.memberships);
    return true;
  }

  function addSquadMembers(squadId: string, athleteIds: string[]): boolean {
    if (!activeOrganization) return false;
    const updated = addDemoSquadMembers(
      squadMemberships,
      squads,
      athletes,
      activeOrganization.organization.id,
      squadId,
      athleteIds,
    );
    if (!updated) return false;
    setSquadMemberships(updated);
    return true;
  }

  function removeSquadMembers(squadId: string, athleteIds: string[]): boolean {
    if (!activeOrganization) return false;
    const updated = removeDemoSquadMembers(
      squadMemberships,
      squads,
      activeOrganization.organization.id,
      squadId,
      athleteIds,
    );
    if (!updated) return false;
    setSquadMemberships(updated);
    return true;
  }

  return (
    <>
      {demoSignedIn ? (
        <DemoWorkspace
          organizations={organizations}
          activeOrganization={activeOrganization}
          athletes={getOrganizationAthletes(
            athletes,
            activeOrganization?.organization.id ?? null,
            true,
          )}
          certificates={certificates}
          examiners={examiners}
          healthDeclarations={healthDeclarations}
          squads={squads}
          squadMemberships={squadMemberships}
          onOrganizationChange={changeOrganization}
          onCreateOrganization={addOrganization}
          onCreateAthlete={addAthlete}
          onUpdateAthlete={editAthlete}
          onSetAthleteArchived={setAthleteArchived}
          onSaveAthletePhoto={saveAthletePhoto}
          onSaveHealthDeclaration={saveHealthDeclaration}
          onDeleteHealthDeclaration={removeHealthDeclaration}
          onSaveCertificate={saveCertificate}
          onDeleteCertificate={removeCertificate}
          onSaveExaminer={saveExaminer}
          onDeleteExaminer={removeExaminer}
          onSaveSquad={saveSquad}
          onDeleteSquad={removeSquad}
          onAddSquadMembers={addSquadMembers}
          onRemoveSquadMembers={removeSquadMembers}
          onCloseDemo={() => setDemoSignedIn(false)}
        />
      ) : (
        <LandingPage onOpenDemo={() => setDemoSignedIn(true)} />
      )}
      <Toaster position="bottom-right" />
    </>
  );
}

export default App;
