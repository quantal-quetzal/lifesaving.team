import { H3 } from "@/client/components/typography/Typography";
import { Button } from "@/client/components/ui/Button";
import { useToast } from "@/client/components/ui/useToast";
import { useKariQuiz } from "@/client/hooks/useKariQuiz";
import { cn } from "@/client/utils";

export const Question = () => {
  const { nextQuestion, answer, newQuiz, pastAnswers } = useKariQuiz();
  const toast = useToast();

  const answerAndToast = (a: "a" | "b" | "c") => {
    const { correctlyAnswered, question } = answer(a);
    if (correctlyAnswered)
      toast.toast({
        title: "Richtig!",
        className: "text-green-800 bg-green-100 border-green-100",
      });
    else {
      const correctAnswer = question?.answer[question.correct];
      toast.toast({
        title: "Leider falsch!",
        description: (
          <div className="flex flex-col gap-0.5">
            <span className="font-bold">Frage</span>
            {question?.question}
            <span className="font-bold">Richtige Antwort</span>
            {correctAnswer}
            <span className="font-bold">Aus dem Regelwerk</span>
            <blockquote className="pl-2 border-l border-l-red-800 italic">
              {question?.quote}
              <br />
              <span className="text-red-800/60 text-xs mt-1">
                {question?.reference}
              </span>
            </blockquote>
          </div>
        ),
        duration: 30000,
        className: "text-red-800 bg-red-100 border-red-100",
      });
    }
  };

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
                "w-1 h-1",
              )}
            />
          );
        })}
      </div>
      <H3>Nächste Frage:</H3>
      <p>{nextQuestion?.question}</p>
      <div className="flex flex-col w-full gap-2">
        <Button
          variant={"outline"}
          className="w-full h-auto md:h-auto"
          onClick={() => answerAndToast("a")}
        >
          {nextQuestion?.answer.a}
        </Button>
        <Button
          variant={"outline"}
          className="w-full h-auto md:h-auto"
          onClick={() => answerAndToast("b")}
        >
          {nextQuestion?.answer.b}
        </Button>
        <Button
          variant={"outline"}
          className="w-full h-auto md:h-auto"
          onClick={() => answerAndToast("c")}
        >
          {nextQuestion?.answer.c}
        </Button>
      </div>

      {/* <div className="flex flex-col mt-5">
  <Button className="w-full" onClick={() => newQuiz()}>
    Neu starten
  </Button>
</div> */}
      <div className="flex gap-1 mt-5 max-w-[70%]">
        <span className="text-muted-foreground text-xs">
          {`Frage #${nextQuestion?.id}; `}
          <a
            className="underline"
            target="_blank"
            href="https://www.dlrg.de/fileadmin/user_upload/DLRG.de/Fuer-Mitglieder/AA_DLRG2019/Rettungssport/Ueber_den_Rettungssport/Regelwerk-_Rettungssport-2023-redaktionell_geaendert.pdf#page=17"
          >
            Regelwerk Rettungssport
          </a>
          {` ${nextQuestion?.reference}`}
        </span>
      </div>
    </div>
  );
};
