import { useMemo } from "react";
import { checkTrainingText } from "../../../../../../src/client/coach/markdown.ts";
import { meters } from "./model";
import type { Recommendation } from "./week";
import { Proposal } from "./Proposal";
export function Advice({ rec, text }: { rec: Recommendation; text: string }) {
  return (
    <Proposal rec={rec} editor>
      <Comparison rec={rec} text={text} />
    </Proposal>
  );
}
function Comparison({ rec, text }: { rec: Recommendation; text: string }) {
  const planned = useMemo(
    () => (text.trim() ? checkTrainingText(text) : null),
    [text],
  );
  return (
    <>
      {planned && (
        <p>
          Geplant · {meters(planned.total)}
          {planned.questions.length || !planned.series.length
            ? " (unvollständig)"
            : rec.meters !== undefined
              ? " · " +
                (planned.total > rec.meters ? "+" : "") +
                meters(planned.total - rec.meters)
              : ""}
        </p>
      )}
    </>
  );
}
