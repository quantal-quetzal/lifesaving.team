import { useState } from "react";
import { proposal } from "./series";
import type { Recommendation } from "./week";

export function Proposal({
  rec,
  children,
  editor = false,
}: {
  rec: Recommendation;
  children?: React.ReactNode;
  editor?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const result = proposal(rec);
  return (
    <details
      onToggle={(e) => setExpanded(e.currentTarget.open)}
      className={
        editor
          ? "max-h-[30dvh] overflow-y-auto rounded-md bg-paper px-3 text-left text-xs"
          : "mt-1 text-xs"
      }
    >
      <summary className="cursor-pointer py-1.5 font-semibold">
        <span
          className={
            editor && result.rows.length ? "workout-target" : undefined
          }
        >
          {rec.slot.goalMeters
            ? editor
              ? "Manuelles Ziel "
              : "Ziel "
            : editor
              ? "Empfehlung "
              : ""}
          {result.target} · {rec.label}
          {result.rows.length > 1 && (
            <span className="ml-1 text-ink-soft">
              {" "}
              · {result.rows.length} HS
            </span>
          )}
        </span>
        {editor &&
          !expanded &&
          result.rows.map((row, i) => (
            <span key={row.title} className="block font-normal leading-5">
              <b>HS {i + 1}</b> · {row.detail}
            </span>
          ))}
        {editor && !expanded && result.balance && (
          <span className="block font-normal text-ink-soft">
            {result.balance}
          </span>
        )}
      </summary>
      <div className="pb-2">
        {result.rows.map((row) => (
          <div key={row.title} className="border-t border-ink/10 py-1.5">
            <div className="flex items-baseline justify-between gap-2 font-semibold">
              <span>{row.title}</span>
              <span className="whitespace-nowrap tabular-nums">
                {row.volume}
              </span>
            </div>
            <p className="leading-5">{row.detail}</p>
          </div>
        ))}
        {result.balance && (
          <p className="border-t border-ink/10 pt-1.5 font-medium">
            {result.balance}
          </p>
        )}
        {result.notes.map((note) => (
          <p className="mt-1 text-ink-soft" key={note}>
            {note}
          </p>
        ))}
        {expanded && children}
      </div>
    </details>
  );
}
