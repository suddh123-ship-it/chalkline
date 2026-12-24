import { Check, Copy, Download, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ChapterCard } from './components/ChapterCard';
import { Header } from './components/Header';
import { AnalyzeVideoModal, AskTutorDrawer } from './components/ModalsAndDrawers';
import { DiagramsGalleryView, QuizView, StudyNotesView } from './components/SecondaryViews';
import { StudyCompanion } from './components/StudyCompanion';
import { DATABRICKS_LESSON } from './data/databricksLesson';
import type { ActiveTab, ChapterFilter, ChatTurn, TutorChapter, TutorLesson } from './types/tutor';
import {
  buildChapterNarrationText,
  buildJsonExport,
  buildMarkdownExport,
  estimateReadingMinutes,
  filterChapters,
} from './utils/tutorUtils';

const STORAGE_KEYS = {
  completed: 'chalkline.completed.v1',
  notes: 'chalkline.notes.v1',
  quiz: 'chalkline.quiz.v1',
  customLesson: 'chalkline.customLesson.v1',
};

function readStorageJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [lesson, setLesson] = useState<TutorLesson>(() =>
    readStorageJson<TutorLesson | null>(STORAGE_KEYS.customLesson, null) ?? DATABRICKS_LESSON
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>('script');
  const [activeChapterId, setActiveChapterId] = useState<string>(lesson.chapters[0]?.id ?? '');
  const [seekSeconds, setSeekSeconds] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterMode, setFilterMode] = useState<ChapterFilter>('all');

  const [completedList, setCompletedList] = useState<string[]>(() =>
    readStorageJson<string[]>(STORAGE_KEYS.completed, [])
  );
  const [personalNotes, setPersonalNotes] = useState<string>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEYS.notes) ?? '';
    } catch {
      return '';
    }
  });
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>(() =>
    readStorageJson<Record<string, number>>(STORAGE_KEYS.quiz, {})
  );

  const [analyzeOpen, setAnalyzeOpen] = useState(false);
  const [askChapter, setAskChapter] = useState<TutorChapter | null>(null);
  const [chatByChapter, setChatByChapter] = useState<Record<string, ChatTurn[]>>({});
  const [copiedAll, setCopiedAll] = useState(false);

  // Web Speech API state
  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [speakingChapterId, setSpeakingChapterId] = useState<string | null>(null);
  const [speechRate, setSpeechRate] = useState<number>(1);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const completedIds = useMemo(() => new Set(completedList), [completedList]);
  const filteredChapters = useMemo(
    () => filterChapters(lesson.chapters, searchQuery, filterMode, completedIds),
    [lesson.chapters, searchQuery, filterMode, completedIds]
  );
  const readingMinutes = useMemo(() => estimateReadingMinutes(lesson.chapters), [lesson.chapters]);
  const diagramCount = useMemo(
    () => lesson.chapters.filter((ch) => Boolean(ch.diagram)).length,
    [lesson.chapters]
  );

  // Persist user progress in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.completed, JSON.stringify(completedList));
    } catch {
      // ignore storage errors
    }
  }, [completedList]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.quiz, JSON.stringify(quizAnswers));
    } catch {
      // ignore storage errors
    }
  }, [quizAnswers]);

  useEffect(() => {
    return () => {
      if (speechSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [speechSupported]);

  const stopSpeech = () => {
    if (!speechSupported) return;
    window.speechSynthesis.cancel();
    utteranceRef.current = null;
    setSpeakingChapterId(null);
  };

  const toggleNarrateChapter = (chapter: TutorChapter) => {
    if (!speechSupported) return;
    if (speakingChapterId === chapter.id) {
      stopSpeech();
      return;
    }
    stopSpeech();
    const utterance = new SpeechSynthesisUtterance(buildChapterNarrationText(chapter));
    utterance.rate = speechRate;
    utterance.onend = () => setSpeakingChapterId(null);
    utterance.onerror = () => setSpeakingChapterId(null);
    utteranceRef.current = utterance;
    setSpeakingChapterId(chapter.id);
    setActiveChapterId(chapter.id);
    window.speechSynthesis.speak(utterance);
  };

  const handleToggleComplete = (chapterId: string) => {
    setCompletedList((prev) =>
      prev.includes(chapterId) ? prev.filter((id) => id !== chapterId) : [...prev, chapterId]
    );
  };

  const handleJumpToChapter = (chapter: TutorChapter) => {
    setActiveTab('script');
    setActiveChapterId(chapter.id);
    setSeekSeconds(chapter.startSeconds);
    window.requestAnimationFrame(() => {
      const el = document.getElementById(`chapter-${chapter.id}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleJumpToTime = (seconds: number, chapterId: string) => {
    setActiveChapterId(chapterId);
    setSeekSeconds(seconds);
  };

  const handleStepChapter = (direction: -1 | 1) => {
    const idx = lesson.chapters.findIndex((ch) => ch.id === activeChapterId);
    const nextIdx =
      idx === -1
        ? 0
        : Math.max(0, Math.min(lesson.chapters.length - 1, idx + direction));
    const next = lesson.chapters[nextIdx];
    if (next) {
      handleJumpToChapter(next);
      if (speakingChapterId) {
        toggleNarrateChapter(next);
      }
    }
  };

  const handleCopyFullScript = async () => {
    const md = buildMarkdownExport(lesson, personalNotes);
    try {
      await navigator.clipboard.writeText(md);
      setCopiedAll(true);
      window.setTimeout(() => setCopiedAll(false), 1800);
    } catch {
      setCopiedAll(false);
    }
  };

  const handleDownloadMarkdown = () => {
    const md = buildMarkdownExport(lesson, personalNotes);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${lesson.youtubeId}-complete-asset.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadJson = () => {
    const json = buildJsonExport(lesson, personalNotes, completedList);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${lesson.youtubeId}-complete-asset.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleLessonGenerated = (nextLesson: TutorLesson) => {
    stopSpeech();
    setLesson(nextLesson);
    setActiveChapterId(nextLesson.chapters[0]?.id ?? '');
    setSeekSeconds(0);
    setSearchQuery('');
    setFilterMode('all');
    setActiveTab('script');
    try {
      window.localStorage.setItem(STORAGE_KEYS.customLesson, JSON.stringify(nextLesson));
    } catch {
      // ignore storage errors
    }
  };

  const handleRestoreDefault = () => {
    stopSpeech();
    setLesson(DATABRICKS_LESSON);
    setActiveChapterId(DATABRICKS_LESSON.chapters[0]?.id ?? '');
    setSeekSeconds(0);
    setSearchQuery('');
    setFilterMode('all');
    setActiveTab('script');
    try {
      window.localStorage.removeItem(STORAGE_KEYS.customLesson);
    } catch {
      // ignore storage errors
    }
  };

  const handleSaveNotes = (next: string) => {
    setPersonalNotes(next);
    try {
      window.localStorage.setItem(STORAGE_KEYS.notes, next);
    } catch {
      // ignore storage errors
    }
  };

  const handleAddChatTurn = (chapterId: string, turn: ChatTurn) => {
    setChatByChapter((prev) => ({
      ...prev,
      [chapterId]: [...(prev[chapterId] ?? []), turn],
    }));
  };

  const activeChapterObj =
    lesson.chapters.find((ch) => ch.id === activeChapterId) ?? lesson.chapters[0];

  return (
    <div className="min-h-screen bg-[#f6f7f9] text-[#0f172a]">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenAnalyze={() => setAnalyzeOpen(true)}
      />

      <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {activeTab === 'script' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
            {/* Hero card — always first on both mobile and desktop */}
            <section className="order-1 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-8">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                <span className="font-medium text-slate-700">{lesson.creator}</span>
                <span aria-hidden="true">·</span>
                <span>{lesson.durationLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{lesson.chapters.length} chapters</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{diagramCount} interactive diagrams</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{readingMinutes} min read</span>
              </div>

              <h1 className="mt-2.5 max-w-2xl font-display text-[24px] font-bold leading-[1.18] tracking-tight text-slate-900 sm:text-[30px] text-balance">
                {lesson.title}
              </h1>

              <p className="mt-3 max-w-[66ch] text-[15px] leading-relaxed text-slate-600">
                {lesson.overview}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyFullScript}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                >
                  {copiedAll ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedAll ? 'Copied full asset' : 'Copy full asset'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadMarkdown}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Markdown</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export JSON</span>
                </button>
                {lesson.isCustom && (
                  <button
                    type="button"
                    onClick={handleRestoreDefault}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Back to Databricks Masterclass</span>
                  </button>
                )}
              </div>

              {lesson.sources && lesson.sources.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span className="font-medium text-slate-700">Sources:</span>
                  {lesson.sources.map((src) => (
                    <a
                      key={src.url}
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#0369a1] hover:underline truncate max-w-[220px]"
                    >
                      {src.title || src.url}
                    </a>
                  ))}
                </div>
              )}
            </section>

            {/* Sticky Study Companion — second on mobile right under Hero, right sticky column on desktop */}
            <div className="order-2 lg:col-span-4 lg:row-span-2 lg:col-start-9 lg:row-start-1">
              <StudyCompanion
                lesson={lesson}
                activeChapterId={activeChapterId}
                seekSeconds={seekSeconds}
                searchQuery={searchQuery}
                filterMode={filterMode}
                filteredChapters={filteredChapters}
                completedIds={completedIds}
                isSpeaking={Boolean(speakingChapterId)}
                speechRate={speechRate}
                speechSupported={speechSupported}
                onSearchChange={setSearchQuery}
                onFilterChange={setFilterMode}
                onSelectChapter={handleJumpToChapter}
                onToggleSpeakCurrent={() => {
                  if (activeChapterObj) {
                    toggleNarrateChapter(activeChapterObj);
                  }
                }}
                onStepChapter={handleStepChapter}
                onSpeedChange={setSpeechRate}
              />
            </div>

            {/* Chapter Script Feed */}
            <div className="order-3 min-w-0 space-y-6 lg:col-span-8 lg:col-start-1">
              {filteredChapters.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    No matching chapters found
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Try clearing your search term or switching the filter back to All.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setFilterMode('all');
                    }}
                    className="mt-4 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 cursor-pointer"
                  >
                    Reset filters
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {filteredChapters.map((chapter) => (
                    <ChapterCard
                      key={chapter.id}
                      chapter={chapter}
                      isActive={chapter.id === activeChapterId}
                      isCompleted={completedIds.has(chapter.id)}
                      isNarrating={speakingChapterId === chapter.id}
                      onJumpToTime={handleJumpToTime}
                      onToggleComplete={handleToggleComplete}
                      onToggleNarrate={toggleNarrateChapter}
                      onAskTutor={(ch) => setAskChapter(ch)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'diagrams' && (
          <DiagramsGalleryView lesson={lesson} onJumpToChapter={handleJumpToChapter} />
        )}

        {activeTab === 'notes' && (
          <StudyNotesView
            lesson={lesson}
            personalNotes={personalNotes}
            onSaveNotes={handleSaveNotes}
          />
        )}

        {activeTab === 'quiz' && (
          <QuizView
            lesson={lesson}
            answers={quizAnswers}
            onSelectAnswer={(qId, optIdx) =>
              setQuizAnswers((prev) => ({ ...prev, [qId]: optIdx }))
            }
            onResetQuiz={() => setQuizAnswers({})}
          />
        )}
      </main>

      <footer className="mt-12 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-slate-500 sm:px-6 lg:px-8">
          <span>Chalkline · Interactive Video Tutor Studio</span>
          <a
            href={lesson.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#0369a1] hover:underline"
          >
            Watch original video on YouTube
          </a>
        </div>
      </footer>

      <AnalyzeVideoModal
        open={analyzeOpen}
        isCustomLesson={Boolean(lesson.isCustom)}
        onClose={() => setAnalyzeOpen(false)}
        onLessonGenerated={handleLessonGenerated}
        onRestoreDefault={handleRestoreDefault}
      />

      <AskTutorDrawer
        chapter={askChapter}
        videoTitle={lesson.title}
        turns={askChapter ? (chatByChapter[askChapter.id] ?? []) : []}
        onClose={() => setAskChapter(null)}
        onAddTurn={(turn) => {
          if (askChapter) {
            handleAddChatTurn(askChapter.id, turn);
          }
        }}
      />
    </div>
  );
}
