import { useAtom } from "jotai";
import { focusAtom } from "jotai-optics";
import { atomWithStorage } from "jotai/utils";
import { useEffect } from "react";

export type Question = {
  id: number;
  question: string;
  answer: {
    a: string;
    b: string;
    c: string;
  };
  correct: "a" | "b" | "c";
  reference: string;
  quote: string;
};

type Quiz = {
  questions: Question[];
  answers: ("a" | "b" | "c")[];
};

// function parseQuestions(content: string): Question[] {
//   const questions: Question[] = [];
//   const questionBlocks = content.split("Frage:").slice(1); // Splitting by 'Frage:'
//   questionBlocks.forEach((block, index) => {
//     const parts = block
//       .split("\n")
//       .map((line) => line.trim())
//       .filter((line) => line);
//     const question = parts[0]!;
//     const answers = {
//       a: parts[1]!.substring(3),
//       b: parts[2]!.substring(3),
//       c: parts[3]!.substring(3),
//     };
//     const correct = parts
//       .find((p) => /^[ABC]\)/.test(p))
//       ?.charAt(0)
//       .toLowerCase() as "a" | "b" | "c";
//     const reference = parts[4]!.substring(10);
//     questions.push({
//       id: index + 94,
//       question,
//       answer: answers,
//       correct,
//       reference,
//     });
//   });
//   return questions;
// }

const kariQuizAtom = atomWithStorage<Quiz>("kariQuiz", {
  questions: [],
  answers: [],
});
const questionsAtom = focusAtom(kariQuizAtom, (optic) =>
  optic.prop("questions"),
);
const answersAtom = focusAtom(kariQuizAtom, (optic) => optic.prop("answers"));

export const useKariQuiz = () => {
  const [questions, setQuestions] = useAtom(questionsAtom);
  const [answers, setAnswers] = useAtom(answersAtom);

  useEffect(() => {
    const func = async () => {
      if (questions && setQuestions && setAnswers && !questions.length) {
        console.log(`Fetching coz only ${questions.length} questions left.`);

        const res = await fetch(
          "/regelwerk-rettungssport-2023/fragenkatalog2.json",
        );
        const allQuestions = await res.json();

        // shuffle
        const shuffled = [...allQuestions].sort(
          (_a, _b) => 0.5 - Math.random(),
        );
        setQuestions(shuffled.slice(0, 15));
        setAnswers([]);
      }
    };
    func();
  }, [questions, setQuestions, setAnswers]);

  console.log({ answers, questions });

  return {
    newQuiz: () => setQuestions([]),
    pastAnswers: questions.map((q, i) =>
      answers[i] === undefined ? undefined : answers[i] === q.correct,
    ),
    answer: (a: "a" | "b" | "c") => {
      setAnswers([...answers, a]);
      const q = questions.at(answers.length);
      return { correctlyAnswered: q?.correct === a, question: q };
    },
    nextQuestion: questions.at(answers.length),
    done: answers.length === questions.length,
  };
};
