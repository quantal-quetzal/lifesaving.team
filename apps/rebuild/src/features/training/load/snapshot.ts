import type { PlanNode } from "../planningModel";
import { macroSheets, type Template, type MacroSheet } from "./macroSheets";

function serialize(
  group: string,
  season: PlanNode,
  nodes: PlanNode[],
  template: Template,
) {
  const macros = nodes
    .filter((n) => n.kind === "MACRO")
    .map((m) => ({
      id: m.id,
      sheets: macroSheets(season, nodes, m, template).map(
        ({ weeks, offset, counts, times, reference, number }) => ({
          offset,
          counts,
          times,
          reference,
          number,
          weeks: weeks.map(({ date, p, planned, byTime }) => ({
            date,
            p,
            planned,
            entries: [...byTime],
          })),
        }),
      ),
    }));
  return { version: 1, group, season, nodes, macros };
}

export type SavedPlan = {
  group: string;
  season: PlanNode;
  nodes: PlanNode[];
  macros: { id: string; sheets: MacroSheet[] }[];
};
export function capturePlan(...args: Parameters<typeof serialize>) {
  return JSON.stringify(serialize(...args));
}
export function readPlan(json: string): SavedPlan {
  const { version, group, season, nodes, macros } = JSON.parse(
    json,
  ) as ReturnType<typeof serialize>;
  if (version !== 1) throw new Error("Unbekanntes Planungsformat");
  return {
    group,
    season,
    nodes,
    macros: macros.map(({ id, sheets }) => ({
      id,
      sheets: sheets.map(({ weeks, ...layout }) => ({
        ...layout,
        season,
        weeks: weeks.map(({ entries, ...week }) => {
          const byTime = new Map(entries);
          return { ...week, byTime, sessions: [...byTime.values()] };
        }),
      })),
    })),
  };
}
