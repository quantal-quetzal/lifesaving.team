import { useState } from "react";
import { createRoot } from "react-dom/client";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { getFunctionName } from "convex/server";
import "../../src/styles.css";
import { TrainingGroupsPage } from "@/features/training/TrainingGroupsPage";
import { generateSeason } from "@/features/training/seasonPeriodization";

const client = new ConvexReactClient("http://127.0.0.1:3210");
const season = generateSeason({
  start: "2027-01-04",
  highlights: ["2027-04-10", "2027-07-17"],
}).data!;
const common = { groupId: "group", updatedAt: 1 };
const nodes = [
  {
    ...common,
    id: "season",
    kind: "SEASON",
    parentId: null,
    startDate: season.start,
    endDate: season.end,
    highlights: [
      { title: "Landesmeisterschaft", date: "2027-04-10" },
      { title: "", date: "2027-07-17" },
    ],
  },
  ...season.macrocycles.flatMap((m, i) => [
    {
      ...common,
      id: "m" + i,
      parentId: "season",
      kind: "MACRO",
      startDate: m.start,
      endDate: m.end,
      highlightDate: m.highlight,
    },
    ...m.mesocycles.flatMap((p, j) => [
      {
        ...common,
        id: i + "-" + j,
        parentId: "m" + i,
        kind: "MESO",
        startDate: p.start,
        endDate: p.end,
        mesocycleType: p.type,
        occurrence: p.occurrence,
      },
      ...p.microcycles.map((w) => ({
        ...common,
        id: w.start,
        parentId: i + "-" + j,
        kind: "MICRO",
        startDate: w.start,
        endDate: w.end,
      })),
    ]),
  ]),
];
const data = {
  "training:listGroups": [
    { id: "group", name: "Wettkampfteam", year: 2027, memberIds: [] },
  ],
  "training:listYears": [2027],
  "training:listPlanNodes": location.search.includes("empty")
    ? [{ ...nodes[0], highlights: [] }]
    : nodes,
};
client.watchQuery = (ref) => ({
  localQueryResult: () => data[getFunctionName(ref) as keyof typeof data],
  onUpdate: () => () => {},
  journal: () => undefined,
  localQueryLogs: () => undefined,
});
client.mutation = async (_ref, args) => {
  document.querySelector("output")!.textContent = JSON.stringify(args);
};
export function Fixture() {
  const [wizard, setWizard] = useState<"periodization" | undefined>();
  const [selected, setSelected] = useState<string>();
  return (
    <TrainingGroupsPage
      year={2027}
      selectedGroupId="group"
      organizationId="org"
      athletes={[]}
      selectedPlanId={selected}
      planningWizard={wizard}
      onYearChange={() => {}}
      onSelectionChange={() => {}}
      onPlanSelectionChange={setSelected}
      onPlanningWizardChange={(next, _, id) => {
        setSelected(id);
        setWizard(next);
      }}
    />
  );
}
createRoot(document.getElementById("root")!).render(
  <ConvexProvider client={client}>
    <Fixture />
  </ConvexProvider>,
);
