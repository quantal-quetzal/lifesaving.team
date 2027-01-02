import { capturePlan } from "@/features/training/load/snapshot";
import type { PlanNode } from "@/features/training/planningModel";
import { TrainerDirectory } from "@/features/organizations/TrainerDirectory";
import { OrganizationResources } from "@/features/organizations/OrganizationResources";
import type { Id } from "../../convex/_generated/dataModel";
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { getFunctionName } from "convex/server";
import "../../src/styles.css";
import { TrainingGroupsPage } from "@/features/training/TrainingGroupsPage";
import { generateSeason } from "@/features/training/seasonPeriodization";

const client = new ConvexReactClient("http://127.0.0.1:3210");
const season = generateSeason({
  start: location.search.includes("load") ? "2099-01-05" : "2027-01-04",
  highlights: location.search.includes("longSeason")
    ? ["2027-03-06", "2027-05-22", "2027-07-31", "2027-10-09", "2027-12-18"]
    : location.search.includes("load")
      ? ["2099-04-11"]
      : ["2027-04-10", "2027-07-17"],
}).data!;
const common = { groupId: "group", updatedAt: 1 };
const nodes = [
  {
    ...common,
    holidayState: location.search.includes("calendar") ? "NW" : undefined,
    publicHolidayState: location.search.includes("calendar") ? "NW" : undefined,
    id: "season",
    activeSnapshotId: location.search.includes("saved") ? "saved" : undefined,
    ...(location.search.includes("load")
      ? { distanceProfile: "SPRINT", trainingStage: "GLT" }
      : {}),
    kind: "SEASON",
    parentId: null,
    startDate: season.start,
    endDate: season.end,
    events: location.search.includes("events")
      ? [
          {
            kind: "holidays",
            date: "2027-02-01",
            endDate: "2027-02-13",
            title: "Winterferien",
            availability: "none",
          },
          {
            kind: "B",
            date: "2027-03-06",
            title: "Qualifikation",
            load: "reduce",
          },
        ]
      : [],
    highlights: season.macrocycles.map((m, i) => ({
      title: i === 0 ? "Landesmeisterschaft" : "",
      date: m.highlight,
    })),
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
  "training:snapshots": [],
  "training:snapshotData": location.search.includes("saved")
    ? {
        name: "Januar",
        json: capturePlan(
          "Schwarz",
          nodes[0] as unknown as PlanNode,
          nodes as unknown as PlanNode[],
          {
            slots: [
              {
                id: "a",
                weekday: 1,
                time: "18:00",
                activity: "Wasser",
                location: "Halle",
                minutes: 90,
              },
            ],
          },
        ),
      }
    : undefined,
  "training:listGroups": [
    {
      id: "group",
      name: "Wettkampfteam",
      years: [2027],
      hasNormalWeek: true,
      memberIds: [],
    },
  ],
  "training:listYears": [2027],
  "training:listPlanNodes": location.search.includes("empty")
    ? []
    : location.search.includes("multi")
      ? [
          ...nodes,
          {
            ...nodes[0],
            id: "season2",
            startDate: "2028-01-01",
            endDate: "2028-12-31",
            highlights: [],
            holidayState: undefined,
            publicHolidayState: undefined,
          },
        ]
      : nodes,
};
declare global {
  interface Window {
    scheduleCall: (name: string, args: unknown) => Promise<unknown>;
  }
}
const watches = new Set<() => Promise<void>>();
const cache = new Map<string, unknown>();
client.watchQuery = (ref, args) => {
  const name = getFunctionName(ref);
  const key = name + JSON.stringify(args);
  return {
    localQueryResult: () =>
      /^schedule:/.test(name)
        ? cache.get(key)
        : data[name as keyof typeof data],
    onUpdate: (notify: () => void) => {
      if (!/^schedule:/.test(name)) return () => {};
      const refresh = async () => {
        try {
          cache.set(key, await window.scheduleCall(name, args));
        } catch (error) {
          cache.set(key, error);
        }
        notify();
      };
      watches.add(refresh);
      void refresh();
      return () => {
        watches.delete(refresh);
      };
    },
    journal: () => undefined,
    localQueryLogs: () => undefined,
  };
};
client.mutation = async (ref, args) => {
  if (/^schedule:/.test(getFunctionName(ref))) {
    const result = await window.scheduleCall(getFunctionName(ref), args);
    await Promise.all([...watches].map((refresh) => refresh()));
    return result;
  }
  document.querySelector("output")!.textContent = JSON.stringify(args);
  return { seasonId: "created", seasonEnd: "2027-04-25" };
};
export function Fixture() {
  const [wizard, setWizard] = useState<"periodization" | undefined>();
  const [view, setView] = useState<{ week?: string; normal?: boolean }>({});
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
      {...view}
      onWeekChange={(_, week, normal) => setView({ week, normal })}
      onPlanSelectionChange={(id) => {
        setView({});
        setSelected(id);
      }}
      onPlanningWizardChange={(next, _, id) => {
        setSelected(id);
        setWizard(next);
      }}
    />
  );
}
createRoot(document.getElementById("root")!).render(
  <ConvexProvider client={client}>
    {location.search.includes("resources") ? (
      <div className="p-3 space-y-4">
        <TrainerDirectory organizationId={"org" as Id<"organizations">} admin />
        <OrganizationResources
          organizationId={"org" as Id<"organizations">}
          admin
        />
      </div>
    ) : (
      <Fixture />
    )}
  </ConvexProvider>,
);
