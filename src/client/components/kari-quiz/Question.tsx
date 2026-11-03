import { H3 } from "@/client/components/typography/Typography";
import { Button } from "@/client/components/ui/Button";
import type { AnswerKey, QuizQuestion } from "./questions";

export function Question({
  question,
  index,
  total,
  selected,
  onAnswer,
  onNext,
}: {
  question: QuizQuestion;
  index: number;
  total: number;
  selected?: AnswerKey;
  onAnswer: (answer: AnswerKey) => void;
  onNext: () => void;
}) {
  return (
    <div className="flex w-full flex-col gap-4 text-left">
      <p className="text-sm text-muted-foreground">
        Frage {index + 1} von {total}
      </p>
      <H3>{question.question}</H3>
      <div className="flex flex-col gap-2">
        {(["a", "b", "c"] as const).map((key) => (
          <Button
            key={key}
            variant="outline"
            className="h-auto min-h-10 justify-start whitespace-normal py-3 text-left md:h-auto"
            disabled={selected !== undefined}
            onClick={() => onAnswer(key)}
          >
            {question.answers[key]}
          </Button>
        ))}
      </div>
      {selected !== undefined && (
        <div role="status" className="rounded-lg border bg-slate-50 p-4">
          <p className="font-semibold">
            {selected === question.correct ? "Richtig!" : "Leider falsch."}
          </p>
          {selected !== question.correct && (
            <p className="mt-2">
              Richtig: {question.answers[question.correct]}
            </p>
          )}
          <p className="mt-2">{question.explanation}</p>
          <a
            className="mt-2 inline-block text-sm underline"
            href={question.source.href}
            target="_blank"
            rel="noreferrer"
          >
            {question.source.label}
          </a>
        </div>
      )}
      {selected !== undefined && (
        <Button className="w-full" onClick={onNext}>
          {index + 1 === total ? "Ergebnis ansehen" : "Nächste Frage"}
        </Button>
      )}
    </div>
  );
}
