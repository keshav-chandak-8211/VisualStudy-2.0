"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/state-view";
import type { RecallQuestion } from "@/lib/recall/engine";

interface RecallFeedback {
  score: number;
  correct: boolean;
  missingPoints: string[];
  includedPoints: string[];
  feedback: string;
}

export default function RecallPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<RecallQuestion[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<RecallFeedback | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function start() {
      try {
        const response = await fetch("/api/recall/sessions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: "{}",
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error ?? "Could not start recall.");
        if (!cancelled) {
          setSessionId(result.session.id);
          setQuestions(result.questions);
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not start recall.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void start();
    return () => {
      cancelled = true;
    };
  }, []);

  async function submitAnswer() {
    if (!sessionId || !questions[questionIndex] || !answer.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const question = questions[questionIndex];
      const response = await fetch(`/api/recall/sessions/${sessionId}/attempts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answer,
          conceptId: question.conceptId,
          questionType: question.questionType,
          prompt: question.prompt,
          expectedAnswer: question.expectedAnswer,
          sourceRef: question.sourceRef,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not evaluate answer.");
      setFeedback({
        score: result.score,
        correct: result.correct,
        missingPoints: result.missingPoints,
        includedPoints: result.includedPoints,
        feedback: result.feedback,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not evaluate answer.");
    } finally {
      setSubmitting(false);
    }
  }

  function nextQuestion() {
    setQuestionIndex((index) => (index + 1) % questions.length);
    setAnswer("");
    setFeedback(null);
  }

  const question = questions[questionIndex];

  return (
    <AppShell contextLabel="Active Recall">
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 p-6">
        {loading ? (
          <LoadingState title="Preparing recall" description="Generating questions from extracted source concepts..." />
        ) : error ? (
          <ErrorState title="Recall unavailable" description={error} onAction={() => window.location.reload()} />
        ) : !question ? (
          <EmptyState title="No recall questions" description="Upload and process a CBSE chapter first." />
        ) : (
          <>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-[var(--vs-text-muted)]">
                  Question {questionIndex + 1} of {questions.length}
                </p>
                <h1 className="mt-1 text-lg font-semibold">{question.prompt}</h1>
              </div>
              <Badge variant="accent" className="capitalize">
                {question.questionType.replace("-", " ")}
              </Badge>
            </div>

            <textarea
              aria-label="Recall answer"
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              placeholder="Write your answer in your own words..."
              className="min-h-40 w-full resize-y rounded-md border border-[var(--vs-border)] bg-[var(--vs-surface)] p-4 text-sm leading-relaxed text-[var(--vs-text)]"
            />

            <div className="flex items-center justify-between">
              <Button
                variant="outline"
                onClick={() => {
                  setAnswer("");
                  setFeedback(null);
                }}
              >
                Retry
              </Button>
              <Button onClick={submitAnswer} disabled={submitting || !answer.trim()}>
                {submitting ? "Evaluating..." : "Check answer"}
              </Button>
            </div>

            {feedback ? (
              <section className="space-y-3 rounded-md border border-[var(--vs-border)] bg-[var(--vs-surface)] p-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold">
                    {feedback.correct ? "Answer complete" : "Review needed"}
                  </h2>
                  <Badge variant={feedback.correct ? "covered" : "partial"}>
                    {Math.round(feedback.score * 100)}%
                  </Badge>
                </div>
                <p className="text-xs leading-relaxed text-[var(--vs-text-muted)]">{feedback.feedback}</p>
                {feedback.missingPoints.length ? (
                  <div>
                    <p className="text-xs font-semibold">Missing marking points</p>
                    <ul className="mt-1 list-disc pl-5 text-xs text-[var(--vs-text-muted)]">
                      {feedback.missingPoints.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                <p className="text-[11px] text-[var(--vs-text-muted)]">
                  Source: page {question.sourceRef.pageNumber}
                </p>
                <Button size="sm" variant="secondary" onClick={nextQuestion}>
                  Next question
                </Button>
              </section>
            ) : null}
          </>
        )}
      </main>
    </AppShell>
  );
}
