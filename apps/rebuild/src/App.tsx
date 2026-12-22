import { useState } from "react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { demoOrganizations } from "@/features/organizations/demoOrganizations";
import { DemoWorkspace } from "@/features/demo/DemoWorkspace";
import { LandingPage } from "@/features/landing/LandingPage";

function App() {
  const [demoSignedIn, setDemoSignedIn] = useState(false);
  const [activeOrganizationId, setActiveOrganizationId] = useState(
    demoOrganizations[0].id,
  );
  const activeOrganization =
    demoOrganizations.find(({ id }) => id === activeOrganizationId) ??
    demoOrganizations[0];

  function signInToDemo() {
    setDemoSignedIn(true);
    toast.success("Demoansicht geöffnet");
  }

  function signOutOfDemo() {
    setDemoSignedIn(false);
    toast.info("Demoansicht geschlossen");
  }

  function changeOrganization(organizationId: string) {
    const organization = demoOrganizations.find(
      ({ id }) => id === organizationId,
    );
    if (!organization || organization.id === activeOrganizationId) return;

    setActiveOrganizationId(organization.id);
    toast.success(`${organization.name} ausgewählt`);
  }

  return (
    <>
      {demoSignedIn ? (
        <DemoWorkspace
          activeOrganization={activeOrganization}
          onOrganizationChange={changeOrganization}
          onSignOut={signOutOfDemo}
        />
      ) : (
        <LandingPage onSignIn={signInToDemo} />
      )}
      <Toaster position="bottom-right" />
    </>
  );
}

export default App;
