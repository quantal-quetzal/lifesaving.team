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
import {
  deleteDemoCertificate,
  deleteDemoExaminer,
  saveDemoCertificate,
  saveDemoExaminer,
} from "@/features/athletes/certificateState";
import {
  addDemoAthlete,
  getOrganizationAthletes,
  updateDemoAthlete,
} from "@/features/athletes/athleteState";
import { DemoWorkspace } from "@/features/demo/DemoWorkspace";
import { LandingPage } from "@/features/landing/LandingPage";
import type { OrganizationAccess } from "@/features/organizations/model";
import {
  createDemoOrganization,
  getActiveOrganization,
  resolveOrganizationSelection,
} from "@/features/organizations/organizationState";

function App() {
  const [demoSignedIn, setDemoSignedIn] = useState(false);
  const [organizations, setOrganizations] = useState<OrganizationAccess[]>([]);
  const [athletes, setAthletes] = useState<Athlete[]>([]);
  const [certificates, setCertificates] = useState<AthleteCertificate[]>([]);
  const [examiners, setExaminers] = useState<CertificateExaminer[]>([]);
  const [activeOrganizationId, setActiveOrganizationId] = useState<
    string | null
  >(null);
  const activeOrganization = getActiveOrganization(
    organizations,
    activeOrganizationId,
  );

  function changeOrganization(requestedId: string) {
    setActiveOrganizationId((currentId) =>
      resolveOrganizationSelection(organizations, requestedId, currentId),
    );
  }

  function addOrganization(name: string): boolean {
    const id = crypto.randomUUID();
    const updatedOrganizations = createDemoOrganization(
      organizations,
      name,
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

  return (
    <>
      {demoSignedIn ? (
        <DemoWorkspace
          organizations={organizations}
          activeOrganization={activeOrganization}
          athletes={getOrganizationAthletes(
            athletes,
            activeOrganization?.organization.id ?? null,
          )}
          certificates={certificates}
          examiners={examiners}
          onOrganizationChange={changeOrganization}
          onCreateOrganization={addOrganization}
          onCreateAthlete={addAthlete}
          onUpdateAthlete={editAthlete}
          onSaveCertificate={saveCertificate}
          onDeleteCertificate={removeCertificate}
          onSaveExaminer={saveExaminer}
          onDeleteExaminer={removeExaminer}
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
