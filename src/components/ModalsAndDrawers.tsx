import { Loader2, Send, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { ChatTurn, TutorChapter, TutorLesson } from '../types/tutor';
import { extractYouTubeId } from '../utils/tutorUtils';

interface AnalyzeVideoModalProps {
  open: boolean;
  isCustomLesson: boolean;
  onClose: () => void;
  onLessonGenerated: (lesson: TutorLesson) => void;
  onRestoreDefault: () => void;
}

export function AnalyzeVideoModal({
  open,
  isCustomLesson,
  onClose,
  onLessonGenerated,
  onRestoreDefault,
}: AnalyzeVideoModalProps) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmed = url.trim();
    if (!trimmed) {
      setError('Please paste a YouTube video link first.');
      return;
    }
    if (!extractYouTubeId(trimmed)) {
      setError('That does not look like a valid YouTube URL. Try a youtube.com/watch?v=... or youtu.be/... link.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/tutor/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ youtubeUrl: trimmed }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Could not generate a tutor script for that video.');
        return;
      }
      onLessonGenerated(data.lesson as TutorLesson);
      setUrl('');
      onClose();
    } catch {
      setError('Unable to reach the server. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="analyze-video-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="analyze-video-title" className="font-display text-lg font-semibold text-slate-900">
              Analyze another YouTube video
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Paste any educational YouTube link to generate a chapter-by-chapter conversational tutor script, cheat sheet, and quiz.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close analyze video dialog"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3" noValidate>
          <div>
            <label htmlFor="youtube-url-input" className="block text-xs font-medium text-slate-700">
              YouTube Video URL
            </label>
            <input
              id="youtube-url-input"
              type="url"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (error) setError('');
              }}
              placeholder="https://youtu.be/7pee6_Sq3VY"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0369a1] focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-lg border border-[#b45309]/30 bg-[#b45309]/[0.06] px-3 py-2 text-xs text-[#92400e]">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            {isCustomLesson ? (
              <button
                type="button"
                onClick={() => {
                  onRestoreDefault();
                  onClose();
                }}
                className="text-xs font-medium text-[#0369a1] hover:underline cursor-pointer"
              >
                Restore Databricks Masterclass
              </button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0369a1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#075985] disabled:bg-slate-400 cursor-pointer"
              >
                {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{loading ? 'Generating script...' : 'Generate script'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

interface AskTutorDrawerProps {
  chapter: TutorChapter | null;
  videoTitle: string;
  turns: ChatTurn[];
  onClose: () => void;
  onAddTurn: (turn: ChatTurn) => void;
}

export function AskTutorDrawer({
  chapter,
  videoTitle,
  turns,
  onClose,
  onAddTurn,
}: AskTutorDrawerProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!chapter) return null;

  const handleAsk = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) {
      setError('Please enter a question first.');
      return;
    }

    setError('');
    setInput('');
    onAddTurn({
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      chapterTitle: chapter.title,
    });

    setLoading(true);
    try {
      const response = await fetch('/api/tutor/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoTitle,
          chapterTitle: chapter.title,
          chapterSummary: chapter.summary,
          question: trimmed,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Could not get a tutor reply right now.');
        return;
      }
      onAddTurn({
        id: `t-${Date.now()}`,
        role: 'tutor',
        text: data.answer,
        chapterTitle: chapter.title,
      });
    } catch {
      setError('Unable to reach the server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ask-tutor-title"
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div className="min-w-0">
            <h2 id="ask-tutor-title" className="font-display text-base font-semibold text-slate-900">
              Ask the Tutor
            </h2>
            <p className="mt-0.5 truncate text-xs text-slate-500">
              Chapter {String(chapter.number).padStart(2, '0')} · {chapter.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tutor drawer"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="clean-scroll flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {turns.length === 0 ? (
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
              <p className="font-medium text-slate-900">Stuck on something in this chapter?</p>
              <p className="text-xs leading-relaxed">
                Ask for a simpler analogy, a real-world interview angle, or a quick walkthrough of how {chapter.title} connects to the rest of the pipeline.
              </p>
            </div>
          ) : (
            turns.map((turn) => (
              <div
                key={turn.id}
                className={`rounded-xl px-4 py-3 text-sm leading-relaxed ${
                  turn.role === 'user'
                    ? 'ml-6 bg-slate-900 text-white'
                    : 'mr-4 border border-slate-200 bg-slate-50 text-slate-800'
                }`}
              >
                {turn.text}
              </div>
            ))
          )}
          {loading && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0369a1]" />
              <span>Thinking through an explanation...</span>
            </div>
          )}
          {error && (
            <p role="alert" className="rounded-lg border border-[#b45309]/30 bg-[#b45309]/[0.06] px-3 py-2 text-xs text-[#92400e]">
              {error}
            </p>
          )}
        </div>

        <form onSubmit={handleAsk} className="border-t border-slate-200 p-4">
          <div className="flex items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (error) setError('');
              }}
              rows={2}
              placeholder="Ask a follow-up question..."
              aria-label="Question for tutor"
              className="flex-1 resize-none rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0369a1] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              aria-label="Send question"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0369a1] text-white hover:bg-[#075985] disabled:bg-slate-400 cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
