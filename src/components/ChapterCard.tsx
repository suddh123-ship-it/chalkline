import { Check, Copy, MessageSquare, Play, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import type { ScriptBlock, TutorChapter } from '../types/tutor';
import { DiagramView } from './diagrams/DiagramView';

interface ChapterCardProps {
  chapter: TutorChapter;
  isActive: boolean;
  isCompleted: boolean;
  isNarrating: boolean;
  onJumpToTime: (seconds: number, chapterId: string) => void;
  onToggleComplete: (chapterId: string) => void;
  onToggleNarrate: (chapter: TutorChapter) => void;
  onAskTutor: (chapter: TutorChapter) => void;
}

function CodeBlock({ block }: { block: ScriptBlock }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(block.text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-[#0f172a]">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2 text-xs text-slate-300">
        <span className="font-mono text-[11px]">{block.codeLanguage ?? 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy ${block.codeLanguage ?? 'code'} snippet`}
          className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-relaxed text-slate-100">
        <code>{block.text}</code>
      </pre>
    </div>
  );
}

export function ChapterCard({
  chapter,
  isActive,
  isCompleted,
  isNarrating,
  onJumpToTime,
  onToggleComplete,
  onToggleNarrate,
  onAskTutor,
}: ChapterCardProps) {
  return (
    <article
      id={`chapter-${chapter.id}`}
      className={`scroll-mt-24 rounded-2xl border bg-white p-5 transition-colors sm:p-8 ${
        isActive ? 'border-[#0369a1]/50 shadow-sm' : 'border-slate-200'
      }`}
    >
      {/* Chapter header: clean unboxed metadata */}
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
            <span className="font-mono tabular-nums font-medium text-slate-700">
              Chapter {String(chapter.number).padStart(2, '0')}
            </span>
            <span aria-hidden="true">·</span>
            <span>{chapter.sectionGroup}</span>
            <span aria-hidden="true">·</span>
            {/^\d/.test(chapter.timestamp) ? (
              <button
                type="button"
                onClick={() => onJumpToTime(chapter.startSeconds, chapter.id)}
                aria-label={`Jump video to ${chapter.timestamp} for ${chapter.title}`}
                className="inline-flex items-center gap-1 font-mono tabular-nums font-medium text-[#0369a1] hover:text-[#075985] hover:underline cursor-pointer"
              >
                <Play className="h-3 w-3 fill-current" />
                {chapter.timestamp}
              </button>
            ) : (
              <span className="font-mono text-slate-600">{chapter.timestamp}</span>
            )}
          </div>
          <h2 className="font-display text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl text-balance">
            {chapter.title}
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 max-w-2xl">
            {chapter.summary}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onToggleComplete(chapter.id)}
          aria-pressed={isCompleted}
          aria-label={isCompleted ? `Mark "${chapter.title}" as unread` : `Mark "${chapter.title}" understood`}
          className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369a1] ${
            isCompleted
              ? 'border-[#0369a1] bg-[#0369a1]/[0.08] text-[#0369a1]'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Check className="h-3.5 w-3.5" />
          <span>{isCompleted ? 'Understood' : 'Mark understood'}</span>
        </button>
      </div>

      {/* Conversational tutor script blocks */}
      <div className="mt-6 space-y-5 max-w-[70ch]">
        {chapter.blocks.map((block, index) => {
          if (block.kind === 'say') {
            return (
              <p key={index} className="text-[15.5px] leading-[1.72] text-slate-800">
                {block.text}
              </p>
            );
          }

          if (block.kind === 'visual') {
            return (
              <div
                key={index}
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5"
              >
                <div className="text-xs font-semibold text-[#0369a1]">
                  Looking at the visual{block.label ? ` · ${block.label}` : ''}
                </div>
                <p className="mt-1 text-[14.5px] leading-[1.68] text-slate-700">
                  {block.text}
                </p>
              </div>
            );
          }

          if (block.kind === 'analogy') {
            return (
              <div
                key={index}
                className="rounded-xl border border-[#b45309]/25 bg-[#b45309]/[0.04] px-4 py-3.5"
              >
                <div className="text-xs font-semibold text-[#b45309]">
                  Analogy{block.label ? ` · ${block.label}` : ''}
                </div>
                <p className="mt-1 text-[14.5px] leading-[1.68] text-slate-800">
                  {block.text}
                </p>
              </div>
            );
          }

          if (block.kind === 'takeaway') {
            return (
              <div
                key={index}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-relaxed text-slate-800"
              >
                <span className="font-semibold text-slate-900">Key takeaway: </span>
                {block.text}
              </div>
            );
          }

          return <CodeBlock key={index} block={block} />;
        })}
      </div>

      {/* Embedded interactive diagram/chart */}
      {chapter.diagram && (
        <div className="mt-7 border-t border-slate-100 pt-6">
          <div className="mb-3">
            <h3 className="font-display text-base font-semibold text-slate-900">
              {chapter.diagramTitle ?? 'Interactive Diagram'}
            </h3>
            {chapter.diagramCaption && (
              <p className="mt-0.5 text-xs text-slate-600">{chapter.diagramCaption}</p>
            )}
          </div>
          <DiagramView kind={chapter.diagram} />
        </div>
      )}

      {/* Footer: unboxed key terms + actions */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
          {chapter.keyTerms.map((term, idx) => (
            <span key={term} className="inline-flex items-center gap-2">
              {idx > 0 && <span aria-hidden="true">·</span>}
              <span>{term}</span>
            </span>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleNarrate(chapter)}
            aria-label={isNarrating ? `Stop reading ${chapter.title}` : `Read aloud ${chapter.title}`}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              isNarrating
                ? 'border-[#0369a1] bg-[#0369a1] text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {isNarrating ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span>{isNarrating ? 'Stop audio' : 'Read aloud'}</span>
          </button>
          <button
            type="button"
            onClick={() => onAskTutor(chapter)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <MessageSquare className="h-3.5 w-3.5 text-[#0369a1]" />
            <span>Ask tutor</span>
          </button>
        </div>
      </div>
    </article>
  );
}
