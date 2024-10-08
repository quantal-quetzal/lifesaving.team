"use client";

import { Spinner } from "@/client/components/general/Spinner";
import { Button } from "@/client/components/ui/Button";
import {
  Step,
  StepItem,
  Stepper,
  useStepper,
} from "@/client/components/ui/stepper";
import { trpc } from "@/utils/api";
import { ReactNode } from "react";
import { ParsedHostedMeet } from "../../../app/app/meet/host/hostedMeetUtils";
import {
  StepAbfragen,
  StepAbschnitte,
  StepAusrichter,
  StepBasicInfo,
  StepDisziplinen,
  StepEquipment,
  StepMeldung,
  StepTeilnahmegebuehr,
  StepVeranstalter,
  StepVeranstaltungsort,
  StepVolunteers,
  StepWertungsklassen,
} from "./steps";

const steps = [
  {
    label: "Info",
    render: (hostedMeet: ParsedHostedMeet) => (
      <StepBasicInfo hostedMeet={hostedMeet} />
    ),
  },
  {
    label: "Veranstalter",
    render: (hostedMeet: ParsedHostedMeet) => (
      <StepVeranstalter hostedMeet={hostedMeet} />
    ),
  },
  {
    label: "Ausrichter",
    render: (hostedMeet: ParsedHostedMeet) => (
      <StepAusrichter hostedMeet={hostedMeet} />
    ),
  },
  {
    label: "Veranstaltungsort",
    render: (hostedMeet: ParsedHostedMeet) => (
      <StepVeranstaltungsort hostedMeet={hostedMeet} />
    ),
  },
  {
    label: "Abschnitte",
    render: (hostedMeet: ParsedHostedMeet) => (
      <StepAbschnitte hostedMeet={hostedMeet} />
    ),
  },
  {
    label: "Ausstattung",
    render: (hostedMeet: ParsedHostedMeet) => (
      <StepEquipment hostedMeet={hostedMeet} />
    ),
  },
  {
    label: "Meldung",
    render: (hostedMeet: ParsedHostedMeet) => (
      <StepMeldung hostedMeet={hostedMeet} />
    ),
  },
  {
    label: "Gebühren",
    render: (hostedMeet: ParsedHostedMeet) => (
      <StepTeilnahmegebuehr hostedMeet={hostedMeet} />
    ),
  },
  {
    label: "Volunteers",
    render: (hostedMeet: ParsedHostedMeet) => (
      <StepVolunteers hostedMeet={hostedMeet} />
    ),
  },
  {
    label: "Disziplinen",
    render: (hostedMeet: ParsedHostedMeet) => (
      <StepDisziplinen hostedMeet={hostedMeet} />
    ),
  },
  {
    label: "Wertungsklassen",
    render: (hostedMeet: ParsedHostedMeet) => (
      <StepWertungsklassen hostedMeet={hostedMeet} />
    ),
  },
  {
    label: "Abfragen",
    render: (hostedMeet: ParsedHostedMeet) => (
      <StepAbfragen hostedMeet={hostedMeet} />
    ),
  },
] satisfies (StepItem & {
  render: (hostedMeet: ParsedHostedMeet) => ReactNode;
})[];

export const HostedMeetStepper = ({ meetId }: { meetId: string }) => {
  const { data: hostedMeet } = trpc.meet.getHostedMeetById.useQuery({
    id: meetId,
  });
  if (!hostedMeet) {
    return (
      <div className="w-full flex flex-col gap-2 items-center justify-center">
        <Spinner className="text-muted-foreground w-6 h-6" />
        <span className="text-muted-foreground">Wird geladen</span>
      </div>
    );
  }

  return (
    <Stepper
      initialStep={0}
      steps={steps}
      orientation="vertical"
      onClickStep={(n, setStep) => setStep(n)}
    >
      {steps.map(({ label, render }) => {
        return (
          <Step key={label} label={label}>
            <div className="flex border rounded-md p-4">
              {render(hostedMeet)}
            </div>
          </Step>
        );
      })}
      {/* <Footer /> */}
    </Stepper>
  );
};

const Footer = () => {
  const {
    nextStep,
    prevStep,
    resetSteps,
    isDisabledStep,
    hasCompletedAllSteps,
    isLastStep,
    isOptionalStep,
  } = useStepper();
  return (
    <>
      {hasCompletedAllSteps && (
        <div className="h-40 flex items-center justify-center my-4 border bg-secondary text-primary rounded-md">
          <h1 className="text-xl">Woohoo! All steps completed! 🎉</h1>
        </div>
      )}
      <div className="w-full flex justify-end gap-2">
        {hasCompletedAllSteps ? (
          <Button size="sm" onClick={resetSteps}>
            Reset
          </Button>
        ) : (
          <>
            <Button
              disabled={isDisabledStep}
              onClick={prevStep}
              size="sm"
              variant="secondary"
            >
              Prev
            </Button>
            <Button size="sm" onClick={nextStep}>
              {isLastStep ? "Finish" : isOptionalStep ? "Skip" : "Next"}
            </Button>
          </>
        )}
      </div>
    </>
  );
};
