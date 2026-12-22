import { useState } from "react";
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

  return (
    <>
      {demoSignedIn ? (
        <DemoWorkspace
          activeOrganization={activeOrganization}
          onOrganizationChange={setActiveOrganizationId}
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
