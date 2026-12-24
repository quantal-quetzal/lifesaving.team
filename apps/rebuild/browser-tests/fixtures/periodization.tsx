import { useState } from "react";
import { createRoot } from "react-dom/client";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import "../../src/styles.css";
import { MacroPlanningWizard } from "@/features/training/MacroPlanningWizard";
import { PlanningTimeline } from "@/features/training/PlanningTimeline";
import type { PlanNode } from "@/features/training/planningModel";

const client = new ConvexReactClient("http://127.0.0.1:3210");
client.mutation = async (_ref, args) => {
  document.querySelector("output")!.textContent = JSON.stringify(args);
  return { macroCount: 2, mesoCount: 11, microCount: 30 };
};
const season = {
  id: "season",
  highlights: [{ title: "", date: "2027-07-17" }],
  kind: "SEASON",
  parentId: null,
  groupId: "group",
  startDate: "2027-01-05",
  endDate: "2027-12-31",
  updatedAt: 1,
} as PlanNode;
const existing = {
  ...season,
  kind: "MACRO",
  id: "macro",
  parentId: season.id,
} as PlanNode;
export function Fixture() {
  const [step, setStep] = useState<"setup" | "review">("setup");
  const [closed, setClosed] = useState(false);
  if (closed)
    return (
      <PlanningTimeline
        selected={season}
        children={[existing]}
        nodes={[season, existing]}
        onSelect={() => setClosed(false)}
      />
    );
  return (
    <MacroPlanningWizard
      season={{ ...season, updatedAt: step === "review" ? 2 : 1 }}
      existingNodes={[existing]}
      groupId={season.groupId}
      step={step}
      onStepChange={setStep}
      onClose={() => {
        setClosed(true);
        setStep("setup");
      }}
    />
  );
}
createRoot(document.getElementById("root")!).render(
  <ConvexProvider client={client}>
    <Fixture />
  </ConvexProvider>,
);
