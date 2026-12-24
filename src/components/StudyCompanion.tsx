import {
  CheckCircle2,
  ExternalLink,
  Pause,
  Play,
  Search,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from 'lucide-react';
import type { ChapterFilter, TutorChapter, TutorLesson } from '../types/tutor';
import { formatTimestamp } from '../utils/tutorUtils';

interface StudyCompanionProps {
  lesson: TutorLesson;
  activeChapterId: string;
  seekSeconds: number;
  searchQuery: string;
  filterMode: ChapterFilter;
  filteredChapters: TutorChapter[];
  completedIds: Set<string>;
  isSpeaking: boolean;
  speechRate: number;
  speechSupported: boolean;
  onSearchChange: (val: string) => void;
  onFilterChange: (mode: ChapterFilter) => void;
  onSelectChapter: (chapter: TutorChapter) => void;
  onToggleSpeakCurrent: () => void;
  onStepChapter: (direction: -1 | 1) => void;
  onSpeedChange: (rate: number) => void;
}

export function StudyCompanion({
  lesson,
  activeChapterId,
  seekSeconds,
  searchQuery,
  filterMode,
  filteredChapters,
  completedIds,
  isSpeaking,
  speechRate,
  speechSupported,
  onSearchChange,
  onFilterChange,
  onSelectChapter,
  onToggleSpeakCurrent,
  onStepChapter,
  onSpeedChange,
}: StudyCompanionProps) {
  const totalCount = lesson.chapters.length;
  const completedCount = lesson.chapters.filter((ch) => completedIds.has(ch.id)).length;
  const progressPct = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
  const embedSrc = `https://www.youtube-nocookie.com/embed/${lesson.youtubeId}?start=${Math.max(0, Math.floor(seekSeconds))}&rel=0`;

  return (
    <aside className="space-y-4 lg:sticky lg:top-20" aria-label="Video player and chapter index">
      {/* Embedded YouTube Player */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="relative aspect-video w-full bg-slate-900">
          <iframe
            key={`${lesson.youtubeId}-${seekSeconds}`}
            src={embedSrc}
            title={lesson.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        </div>
        <div className="flex items-center justify-between gap-2 px-4 py-2.5 text-xs text-slate-600">
          <span className="font-mono tabular-nums truncate">
            Position: {formatTimestamp(seekSeconds)}
          </span>
          <a
            href={`${lesson.youtubeUrl}${lesson.youtubeUrl.includes('?') ? '&' : '?'}t=${Math.floor(seekSeconds)}s`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 font-medium text-[#0369a1] hover:underline whitespace-nowrap"
          >
            <span>Open on YouTube</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* Tutor Read-Aloud Narration Deck */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
            <Volume2 className="h-4 w-4 text-[#0369a1]" />
            <span>Tutor Narration</span>
          </div>
          <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600">
            <span>Speed</span>
            <select
              value={speechRate}
              onChange={(e) => onSpeedChange(Number(e.target.value))}
              className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] text-slate-800"
            >
              <option value={0.85}>0.85x</option>
              <option value={1}>1.0x</option>
              <option value={1.15}>1.15x</option>
              <option value={1.3}>1.3x</option>
            </select>
          </label>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onStepChapter(-1)}
            aria-label="Previous chapter"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <SkipBack className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onToggleSpeakCurrent}
            disabled={!speechSupported}
            className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300 cursor-pointer whitespace-nowrap"
          >
            {isSpeaking ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
            <span>
              {!speechSupported
                ? 'Speech unavailable'
                : isSpeaking
                ? 'Pause narration'
                : 'Play chapter audio'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onStepChapter(1)}
            aria-label="Next chapter"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <SkipForward className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Chapter Index + Search + Filter + Progress */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-sm font-semibold text-slate-900">Chapters</h2>
          <span className="font-mono text-[11px] tabular-nums text-slate-600" data-testid="progress-label">
            {completedCount} / {totalCount} understood
          </span>
        </div>

        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-[#0369a1] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Search */}
        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search concepts, commands..."
            aria-label="Search tutor script chapters"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-8 pr-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0369a1] focus:bg-white focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2 top-2 rounded p-0.5 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Interactive filter segmented buttons */}
        <div className="mt-2.5 grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1" role="tablist" aria-label="Filter chapters">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'diagrams', label: 'Diagrams' },
              { id: 'remaining', label: 'Unread' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filterMode === f.id}
              onClick={() => onFilterChange(f.id)}
              className={`rounded-md py-1 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                filterMode === f.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Chapter list */}
        <div className="clean-scroll mt-3 max-h-[340px] space-y-1 overflow-y-auto pr-1">
          {filteredChapters.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500">
              No chapters match this filter.
            </p>
          ) : (
            filteredChapters.map((ch) => {
              const isCurrent = ch.id === activeChapterId;
              const isDone = completedIds.has(ch.id);
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onSelectChapter(ch)}
                  className={`flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-[#0369a1]/[0.08] text-slate-900'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="mt-0.5 shrink-0 font-mono text-[11px] tabular-nums text-slate-500">
                    {String(ch.number).padStart(2, '0')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className={`truncate text-xs ${isCurrent ? 'font-semibold' : 'font-medium'}`}>
                      {ch.title}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500">
                      <span className="font-mono tabular-nums">{ch.timestamp}</span>
                      {ch.diagram && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#0369a1]">Diagram</span>
                        </>
                      )}
                    </div>
                  </div>
                  {isDone && (
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0369a1]"
                      aria-label="Understood"
                    />
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </aside>
  );
}
