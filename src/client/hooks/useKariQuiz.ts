import { useEffect, useState } from "react";
import {
  questions,
  type AnswerKey,
  type QuizQuestion,
} from "@/client/components/kari-quiz/questions";

const STORAGE_KEY = "kariQuizF1-v2";
const QUIZ_LENGTH = 15;
const keys: AnswerKey[] = ["a", "b", "c"];

type Quiz = {
  questions: QuizQuestion[];
  answers: AnswerKey[];
  current: number;
};

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

function createQuiz(): Quiz {
  return {
    questions: shuffle(questions)
      .slice(0, QUIZ_LENGTH)
      .map((question) => {
        const shuffledKeys = shuffle(keys);
        return {
          ...question,
          answers: Object.fromEntries(
            keys.map((key, i) => [key, question.answers[shuffledKeys[i]!]]),
          ) as QuizQuestion["answers"],
          correct: keys[shuffledKeys.indexOf(question.correct)]!,
        };
      }),
    answers: [],
    current: 0,
  };
}

function validQuiz(value: unknown): value is Quiz {
  if (!value || typeof value !== "object") return false;
  const quiz = value as Quiz;
  return (
    Array.isArray(quiz.questions) &&
    quiz.questions.length === QUIZ_LENGTH &&
    quiz.questions.every((q) => {
      const current = questions.find((item) => item.id === q?.id);
      return (
        !!current &&
        !!q.answers &&
        keys.every((key) =>
          Object.values(current.answers).includes(q.answers[key]),
        ) &&
        new Set(Object.values(q.answers)).size === keys.length &&
        keys.includes(q.correct) &&
        q.answers[q.correct] === current.answers[current.correct]
      );
    }) &&
    Array.isArray(quiz.answers) &&
    quiz.answers.every((answer) => keys.includes(answer)) &&
    Number.isInteger(quiz.current) &&
    quiz.current >= 0 &&
    quiz.current <= quiz.questions.length &&
    (quiz.answers.length === quiz.current ||
      quiz.answers.length === quiz.current + 1) &&
    quiz.answers.length <= quiz.questions.length
  );
}

export function useKariQuiz() {
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed: unknown = saved ? JSON.parse(saved) : null;
      setQuiz(
        validQuiz(parsed)
          ? {
              ...parsed,
              questions: parsed.questions.map((saved) => ({
                ...questions.find((question) => question.id === saved.id)!,
                answers: saved.answers,
                correct: saved.correct,
              })),
            }
          : createQuiz(),
      );
    } catch {
      setQuiz(createQuiz());
    }
  }, []);
  useEffect(() => {
    if (!quiz) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(quiz));
    } catch {
      /* Quiz remains usable without storage. */
    }
  }, [quiz]);

  return {
    quiz,
    answer: (answer: AnswerKey) =>
      setQuiz((old) =>
        old &&
        old.current < old.questions.length &&
        old.answers.length === old.current
          ? { ...old, answers: [...old.answers, answer] }
          : old,
      ),
    next: () =>
      setQuiz((old) =>
        old &&
        old.current < old.questions.length &&
        old.answers.length === old.current + 1
          ? { ...old, current: old.current + 1 }
          : old,
      ),
    newQuiz: () => setQuiz(createQuiz()),
  };
}
