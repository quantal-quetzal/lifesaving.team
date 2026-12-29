import { useMemo } from "react";
import { checkTrainingText } from "../../../../../../src/client/coach/markdown.ts";
import { meters } from "./model";
export default function Planned({ plans }: { plans: string[] }) {
  const checks = useMemo(() => plans.map(checkTrainingText), [plans]);
  return (
    <span>
      Geplant · {meters(checks.reduce((sum, c) => sum + c.total, 0))}
      {checks.some((c) => c.questions.length || !c.series.length)
        ? " (unvollständig)"
        : ""}
    </span>
  );
}
