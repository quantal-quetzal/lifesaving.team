import { memo, useMemo } from "react";
import { previewTrainingText } from "../../../../../src/client/coach/markdown.ts";

export const WorkoutPreview = memo(function WorkoutPreview({
  text,
}: {
  text: string;
}) {
  const { html, questions } = useMemo(() => previewTrainingText(text), [text]);
  return (
    <div className="min-w-0">
      <article
        aria-label="Trainingsplan"
        className="workout-preview min-w-0 overflow-auto leading-relaxed [overflow-wrap:anywhere] [&_p]:mb-3 [&_ul]:list-disc [&_ol]:list-decimal [&_li]:ml-5 [&_h1]:text-xl [&_h2]:text-lg [&_h1]:font-black [&_h2]:font-black [&_h3]:font-bold [&_th]:border [&_td]:border [&_td]:p-2 [&_th]:p-2"
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {questions.length > 0 && (
        <details className="mt-2 text-sm">
          <summary className="cursor-pointer font-bold">
            {questions.length === 1
              ? "1 offene Strecke"
              : questions.length + " offene Strecken"}
          </summary>
          {questions.map((q, i) => (
            <p key={i} className="mt-2 [overflow-wrap:anywhere]">
              Zeile {q.line} · {q.reason}
              <span className="block whitespace-pre-wrap text-ink-soft">
                {q.source}
              </span>
            </p>
          ))}
        </details>
      )}
    </div>
  );
});
