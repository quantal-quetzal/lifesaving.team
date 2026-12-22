import { useState } from "react";
import { Toaster } from "@/components/ui/sonner";
import type {
  Athlete,
  AthleteAddress,
  AthleteGender,
} from "@/features/athletes/model";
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
          onOrganizationChange={changeOrganization}
          onCreateOrganization={addOrganization}
          onCreateAthlete={addAthlete}
          onUpdateAthlete={editAthlete}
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
