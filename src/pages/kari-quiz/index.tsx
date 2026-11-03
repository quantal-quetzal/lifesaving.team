import { Question } from "@/client/components/kari-quiz/Question";
import { Result } from "@/client/components/kari-quiz/Result";
import { useKariQuiz } from "@/client/hooks/useKariQuiz";
import Image from "next/image";

export default function Page() {
  const { quiz, answer, next, newQuiz } = useKariQuiz();
  const current = quiz?.questions[quiz.current];
  return (
    <div className="flex min-h-screen justify-center bg-muted md:items-center md:p-6">
      <div className="flex w-full max-w-[1024px] min-h-screen flex-row overflow-hidden bg-white shadow-lg md:min-h-[640px] md:rounded-2xl">
        <div className="hidden flex-1 bg-gradient-to-br from-[#1689cd] to-[#9a2ecc] p-5 md:block">
          <div className="flex items-center gap-3 font-bold text-white">
            <Image src="/logo_plain.svg" alt="" height={35} width={35} />
            Lifesaving Team
          </div>
          <div className="mt-16 text-white">
            <h1 className="text-3xl font-bold">Kampfrichter-Quiz</h1>
            <p className="mt-3">
              Übe typische Situationen für deinen Einsatz am Beckenrand.
            </p>
          </div>
        </div>
        <main className="flex flex-1 justify-center bg-white p-5 md:p-8">
          <div className="my-auto w-full max-w-[480px]">
            {!quiz ? (
              <p role="status">Quiz wird geladen …</p>
            ) : current ? (
              <Question
                question={current}
                index={quiz.current}
                total={quiz.questions.length}
                selected={quiz.answers[quiz.current]}
                onAnswer={answer}
                onNext={next}
              />
            ) : (
              <Result
                questions={quiz.questions}
                answers={quiz.answers}
                onRestart={newQuiz}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
