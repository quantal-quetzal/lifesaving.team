import { useState } from "react";
import { Toaster } from "@/components/ui/sonner";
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

  return (
    <>
      {demoSignedIn ? (
        <DemoWorkspace
          organizations={organizations}
          activeOrganization={activeOrganization}
          onOrganizationChange={changeOrganization}
          onCreateOrganization={addOrganization}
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
