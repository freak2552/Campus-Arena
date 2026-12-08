"use client";

import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";

import { useModule } from "@/components/student/courses/ModuleProvider";
import type { KnowledgeCheckQuestion } from "@/types/student-module";

type AnswerResult = {
  isCorrect: boolean;
  correctOptionId: number | null;
  explanation: string | null;
};

type KnowledgeCheckSectionProps = {
  questions: KnowledgeCheckQuestion[];
};

// The questions a teacher added to one topic, shown under the topic's content
export default function KnowledgeCheckSection({
  questions,
}: KnowledgeCheckSectionProps) {
  return (
    <div className="mt-8 space-y-4 border-t border-slate-100 pt-6 dark:border-slate-800">
      <h3 className="text-sm font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
        Knowledge check
      </h3>

      {questions.map((question, index) => (
        <QuestionCard
          key={question.id}
          question={question}
          number={index + 1}
        />
      ))}
    </div>
  );
}

function QuestionCard({
  question,
  number,
}: {
  question: KnowledgeCheckQuestion;
  number: number;
}) {
  const { courseModule } = useModule();

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");

  async function checkAnswer() {
    if (selectedId === null || !courseModule) return;

    setChecking(true);
    setError("");

    try {
      const response = await fetch(
        `/api/student/courses/${courseModule.course.id}/modules/${courseModule.id}/questions/${question.id}/answer`,
        {
          method: "POST",
          cache: "no-store",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ optionId: selectedId }),
        }
      );
      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.success) {
        throw new Error(data?.message || "Could not check your answer.");
      }

      setResult({
        isCorrect: data.isCorrect,
        correctOptionId: data.correctOptionId,
        explanation: data.explanation,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not check your answer.");
    } finally {
      setChecking(false);
    }
  }

  function tryAgain() {
    setResult(null);
    setSelectedId(null);
    setError("");
  }

  const answered = result !== null;

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
      <p className="font-semibold text-slate-900 dark:text-white">
        {number}. {question.question}
      </p>

      <div className="mt-3 space-y-2">
        {question.options.map((option) => {
          const isSelected = selectedId === option.id;
          const isCorrectOption = answered && result?.correctOptionId === option.id;
          const isWrongChoice = answered && isSelected && !result?.isCorrect;

          let style =
            "border-slate-200 bg-white text-slate-700 hover:border-emerald-300 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200";

          if (isCorrectOption) {
            style = "border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200";
          } else if (isWrongChoice) {
            style = "border-red-400 bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-200";
          } else if (isSelected && !answered) {
            style = "border-emerald-600 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200";
          }

          return (
            <button
              key={option.id}
              type="button"
              disabled={answered}
              onClick={() => setSelectedId(option.id)}
              aria-pressed={isSelected}
              className={`flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-left text-sm transition disabled:cursor-default ${style}`}
            >
              <span>{option.text}</span>
              {isCorrectOption && <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />}
              {isWrongChoice && <XCircle size={18} className="shrink-0 text-red-500" />}
            </button>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {answered && (
        <div className="mt-3 text-sm">
          <p className={result?.isCorrect ? "font-semibold text-emerald-700 dark:text-emerald-300" : "font-semibold text-red-600 dark:text-red-300"}>
            {result?.isCorrect ? "Correct!" : "Not quite. The highlighted answer is correct."}
          </p>
          {result?.explanation && (
            <p className="mt-1 text-slate-600 dark:text-slate-300">{result.explanation}</p>
          )}
        </div>
      )}

      <div className="mt-4 flex gap-2">
        {answered ? (
          <button
            type="button"
            onClick={tryAgain}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200"
          >
            Try again
          </button>
        ) : (
          <button
            type="button"
            onClick={checkAnswer}
            disabled={selectedId === null || checking}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {checking ? "Checking..." : "Check answer"}
          </button>
        )}
      </div>
    </div>
  );
}
