import { CheckCircle2, RotateCcw, Save, XCircle } from 'lucide-react';
import { useState } from 'react';
import type { TutorChapter, TutorLesson } from '../types/tutor';
import { calculateQuizScore } from '../utils/tutorUtils';
import { DiagramView } from './diagrams/DiagramView';

export function DiagramsGalleryView({
  lesson,
  onJumpToChapter,
}: {
  lesson: TutorLesson;
  onJumpToChapter: (chapter: TutorChapter) => void;
}) {
  const diagramChapters = lesson.chapters.filter((ch) => Boolean(ch.diagram));

  if (diagramChapters.length === 0) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <h2 className="font-display text-xl font-semibold text-slate-900">
          No interactive diagrams attached to this video yet
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Switch back to the Azure Databricks Masterclass to explore all 8 interactive Spark, Cloud, Auto Loader, and Delta Lake diagrams.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="max-w-2xl">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl text-balance">
          Interactive Diagrams & Comparison Charts
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          Every core architecture diagram and benchmark chart from the masterclass, broken out so you can click through each mechanism at your own pace.
        </p>
      </div>

      <div className="space-y-6">
        {diagramChapters.map((ch) => (
          <section
            key={ch.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"
          >
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono tabular-nums">
                    Chapter {String(ch.number).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{ch.timestamp}</span>
                  <span aria-hidden="true">·</span>
                  <span>{ch.sectionGroup}</span>
                </div>
                <h2 className="mt-1 font-display text-lg font-semibold text-slate-900 sm:text-xl">
                  {ch.diagramTitle ?? ch.title}
                </h2>
                {ch.diagramCaption && (
                  <p className="mt-1 text-sm text-slate-600">{ch.diagramCaption}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => onJumpToChapter(ch)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
              >
                Read full script
              </button>
            </div>
            {ch.diagram && <DiagramView kind={ch.diagram} />}
          </section>
        ))}
      </div>
    </div>
  );
}

export function StudyNotesView({
  lesson,
  personalNotes,
  onSaveNotes,
}: {
  lesson: TutorLesson;
  personalNotes: string;
  onSaveNotes: (next: string) => void;
}) {
  const [draft, setDraft] = useState(personalNotes);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = () => {
    onSaveNotes(draft);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      <div className="space-y-6 lg:col-span-8">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl text-balance">
            Quick Reference & Interview Cheat Sheet
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            Concise rules, commands, and architectural takeaways distilled from {lesson.creator}’s tutorial.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {lesson.cheatSheet.map((item) => (
            <div
              key={item.id}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-5"
            >
              <span className="text-[11px] font-medium text-[#0369a1]">
                {item.category}
              </span>
              <h2 className="mt-1 font-display text-base font-semibold text-slate-900">
                {item.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {item.explanation}
              </p>
              {item.code && (
                <pre className="mt-3 overflow-x-auto rounded-lg bg-[#0f172a] p-3 font-mono text-[11px] leading-relaxed text-slate-100">
                  <code>{item.code}</code>
                </pre>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Personal Notes Editor */}
      <aside className="lg:col-span-4 lg:sticky lg:top-20">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Your Study Notes
            </h2>
            {savedNotice && (
              <span className="text-xs font-medium text-[#0369a1]">Saved locally</span>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Jot down questions, interview answers, or Azure commands to revisit later. Saved automatically in your browser.
          </p>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={12}
            placeholder="Write your notes here..."
            aria-label="Personal study notes"
            className="mt-3 w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-[#0369a1] focus:bg-white focus:outline-none"
          />
          <button
            type="button"
            onClick={handleSave}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save notes</span>
          </button>
        </div>
      </aside>
    </div>
  );
}

export function QuizView({
  lesson,
  answers,
  onSelectAnswer,
  onResetQuiz,
}: {
  lesson: TutorLesson;
  answers: Record<string, number>;
  onSelectAnswer: (questionId: string, optionIndex: number) => void;
  onResetQuiz: () => void;
}) {
  const score = calculateQuizScore(lesson.quiz, answers);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl text-balance">
            Comprehension Check
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Test your grasp of Spark execution, Azure Databricks architecture, Auto Loader, and Delta Lake.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="font-mono text-lg font-semibold tabular-nums text-slate-900" data-testid="quiz-score">
              {score.correct} / {score.total}
            </div>
            <div className="text-[11px] text-slate-500 tabular-nums">
              {score.answered} answered · {score.percent}%
            </div>
          </div>
          {score.answered > 0 && (
            <button
              type="button"
              onClick={onResetQuiz}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      <div className="space-y-5">
        {lesson.quiz.map((q, idx) => {
          const picked = answers[q.id];
          const hasAnswered = typeof picked === 'number';
          const isCorrect = picked === q.correctIndex;

          return (
            <article key={q.id} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <div className="font-mono text-[11px] tabular-nums text-slate-500">
                Question {idx + 1} of {lesson.quiz.length}
              </div>
              <h2 className="mt-1.5 font-display text-base font-semibold text-slate-900 sm:text-lg">
                {q.question}
              </h2>

              <div className="mt-4 space-y-2">
                {q.options.map((opt, optIdx) => {
                  const chosen = picked === optIdx;
                  const rightOption = optIdx === q.correctIndex;
                  let style = 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50';
                  if (hasAnswered) {
                    if (rightOption) {
                      style = 'border-[#0369a1] bg-[#0369a1]/[0.07] text-slate-900 font-medium';
                    } else if (chosen && !rightOption) {
                      style = 'border-[#b45309] bg-[#b45309]/[0.07] text-slate-900';
                    } else {
                      style = 'border-slate-100 bg-slate-50/50 text-slate-500';
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => onSelectAnswer(q.id, optIdx)}
                      className={`flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${style}`}
                    >
                      <span>{opt}</span>
                      {hasAnswered && rightOption && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0369a1]" />
                      )}
                      {hasAnswered && chosen && !rightOption && (
                        <XCircle className="h-4 w-4 shrink-0 text-[#b45309]" />
                      )}
                    </button>
                  );
                })}
              </div>

              {hasAnswered && (
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-700">
                  <span className="font-semibold text-slate-900">
                    {isCorrect ? 'Correct: ' : 'Not quite: '}
                  </span>
                  {q.explanation}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
