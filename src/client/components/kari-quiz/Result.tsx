import { H3 } from "@/client/components/typography/Typography";
import { Button } from "@/client/components/ui/Button";
import { useKariQuiz } from "@/client/hooks/useKariQuiz";
import { cn } from "@/client/utils";

export const Result = () => {
  const { newQuiz, pastAnswers } = useKariQuiz();
  const noOfCorrectlyAnswered = pastAnswers.filter(Boolean).length;
  const desiredResult = Math.floor(pastAnswers.length * 0.9);
  return (
    <div className="flex flex-col gap-2 items-center">
      <div className="flex flex-row gap-0.5">
        {pastAnswers.map((a) => {
          return (
            <span
              className={cn(
                a === undefined
                  ? "bg-slate-200"
                  : a
                  ? "bg-green-500"
                  : "bg-red-500",
                "w-1 h-1"
              )}
            />
          );
        })}
      </div>
      <H3>Dein Ergebnis:</H3>
      <p>{`Du hast ${noOfCorrectlyAnswered} von ${
        pastAnswers.length
      } Fragen richtig beantwortet. ${
        noOfCorrectlyAnswered >= desiredResult
          ? "Sehr gut!"
          : `Für ein gutes Ergebnis sollten mindestens ${desiredResult} Aufgaben richtig beantwortet sein.`
      }`}</p>

      <div className="flex flex-col mt-5">
        <Button className="w-full" onClick={() => newQuiz()}>
          Neu starten
        </Button>
      </div>
    </div>
  );
};
