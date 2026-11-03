import { H3 } from "@/client/components/typography/Typography";
import { Button } from "@/client/components/ui/Button";
import type { AnswerKey, QuizQuestion } from "./questions";

export function Result({
  questions,
  answers,
  onRestart,
}: {
  questions: QuizQuestion[];
  answers: AnswerKey[];
  onRestart: () => void;
}) {
  const correct = questions.filter((q, i) => q.correct === answers[i]).length;
  const missed = questions
    .map((question, i) => ({ question, answer: answers[i] }))
    .filter(({ question, answer }) => answer !== question.correct);
  return (
    <div className="flex w-full flex-col gap-4 text-left">
      <H3>Dein Ergebnis</H3>
      <p>
        Du hast {correct} von {questions.length} Fragen richtig beantwortet (
        {Math.round((correct / questions.length) * 100)} %).
      </p>
      <p className="text-sm text-muted-foreground">
        Dieses Übungsquiz ersetzt keine Kampfrichterprüfung.
      </p>
      <h3 className="font-semibold">Deine Antworten im Rückblick</h3>
      {missed.length === 0 ? (
        <p>Du hast alle Fragen richtig beantwortet.</p>
      ) : (
        missed.map(({ question, answer }) => (
          <article key={question.id} className="rounded-lg border p-4">
            <p className="font-semibold">{question.question}</p>
            <p className="mt-2">
              Deine Antwort:{" "}
              {answer ? question.answers[answer] : "Keine Antwort"}
            </p>
            <p className="mt-2">
              Richtig: {question.answers[question.correct]}
            </p>
            <p className="mt-2">{question.explanation}</p>
            <a
              className="mt-2 inline-block text-sm underline"
              href={question.source.href}
              target="_blank"
              rel="noreferrer"
            >
              {question.source.label}
            </a>
          </article>
        ))
      )}
      <Button className="w-full" onClick={onRestart}>
        Neues Quiz starten
      </Button>
    </div>
  );
}
