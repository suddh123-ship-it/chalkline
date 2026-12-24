import type { ChapterFilter, QuizQuestion, TutorChapter, TutorLesson } from '../types/tutor';

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Extracts an 11-character YouTube video ID from common URL formats
 * (watch?v=, youtu.be/, embed/, shorts/, or a raw ID).
 */
export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (YOUTUBE_ID_REGEX.test(trimmed)) {
    return trimmed;
  }

  try {
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(withProtocol);
    const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();

    if (host === 'youtu.be') {
      const candidate = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
      return YOUTUBE_ID_REGEX.test(candidate) ? candidate : null;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const vParam = parsed.searchParams.get('v');
      if (vParam && YOUTUBE_ID_REGEX.test(vParam)) {
        return vParam;
      }
      const segments = parsed.pathname.split('/').filter(Boolean);
      const markerIdx = segments.findIndex((seg) =>
        ['embed', 'shorts', 'live', 'v'].includes(seg.toLowerCase())
      );
      if (markerIdx !== -1 && segments[markerIdx + 1]) {
        const candidate = segments[markerIdx + 1];
        return YOUTUBE_ID_REGEX.test(candidate) ? candidate : null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function formatTimestamp(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');

  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${minutes}:${pad(seconds)}`;
}

export function parseTimestampToSeconds(timestamp: string): number {
  const cleaned = timestamp.trim();
  if (!cleaned) return 0;
  const parts = cleaned.split(':').map((p) => Number(p));
  if (parts.some((n) => !Number.isFinite(n) || n < 0)) return 0;

  if (parts.length === 3) {
    return Math.floor(parts[0] * 3600 + parts[1] * 60 + parts[2]);
  }
  if (parts.length === 2) {
    return Math.floor(parts[0] * 60 + parts[1]);
  }
  if (parts.length === 1) {
    return Math.floor(parts[0]);
  }
  return 0;
}

export function countWordsInChapter(chapter: TutorChapter): number {
  let total = 0;
  for (const block of chapter.blocks) {
    const words = block.text.trim().split(/\s+/).filter(Boolean);
    total += words.length;
  }
  return total;
}

export function estimateReadingMinutes(chapters: TutorChapter[], wordsPerMinute = 185): number {
  if (chapters.length === 0 || wordsPerMinute <= 0) return 0;
  const totalWords = chapters.reduce((acc, ch) => acc + countWordsInChapter(ch), 0);
  return Math.max(1, Math.round(totalWords / wordsPerMinute));
}

export function filterChapters(
  chapters: TutorChapter[],
  query: string,
  filterMode: ChapterFilter,
  completedIds: Set<string>
): TutorChapter[] {
  const normalizedQuery = query.trim().toLowerCase();

  return chapters.filter((chapter) => {
    if (filterMode === 'diagrams' && !chapter.diagram) {
      return false;
    }
    if (filterMode === 'remaining' && completedIds.has(chapter.id)) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const haystack = [
      chapter.title,
      chapter.sectionGroup,
      chapter.summary,
      chapter.timestamp,
      chapter.diagramTitle ?? '',
      ...chapter.keyTerms,
      ...chapter.blocks.map((b) => b.text),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export function calculateQuizScore(
  questions: QuizQuestion[],
  selectedAnswers: Record<string, number>
): { answered: number; correct: number; total: number; percent: number } {
  const total = questions.length;
  let answered = 0;
  let correct = 0;

  for (const q of questions) {
    const choice = selectedAnswers[q.id];
    if (typeof choice === 'number') {
      answered += 1;
      if (choice === q.correctIndex) {
        correct += 1;
      }
    }
  }

  const percent = total === 0 ? 0 : Math.round((correct / total) * 100);
  return { answered, correct, total, percent };
}

export function buildMarkdownExport(lesson: TutorLesson, personalNotes = ''): string {
  const lines: string[] = [
    `# ${lesson.title}`,
    '',
    `- **Creator:** ${lesson.creator}`,
    `- **Video:** ${lesson.youtubeUrl}`,
    `- **Length:** ${lesson.durationLabel}`,
    `- **Chapters:** ${lesson.chapters.length}`,
    '',
    `## Overview`,
    lesson.overview,
    '',
    `---`,
    '',
  ];

  for (const ch of lesson.chapters) {
    lines.push(`## ${String(ch.number).padStart(2, '0')}. ${ch.title} (${ch.timestamp})`);
    lines.push(`*${ch.summary}*`);
    lines.push('');
    for (const block of ch.blocks) {
      if (block.kind === 'code') {
        lines.push('```' + (block.codeLanguage ?? 'python'));
        lines.push(block.text);
        lines.push('```');
      } else if (block.kind === 'visual') {
        lines.push(`> **On the diagram${block.label ? ` — ${block.label}` : ''}:** ${block.text}`);
      } else if (block.kind === 'analogy') {
        lines.push(`> **Analogy${block.label ? ` — ${block.label}` : ''}:** ${block.text}`);
      } else if (block.kind === 'takeaway') {
        lines.push(`**Key takeaway:** ${block.text}`);
      } else {
        lines.push(block.text);
      }
      lines.push('');
    }
    if (ch.diagramTitle) {
      lines.push(`*Diagram reference:* ${ch.diagramTitle}`);
      if (ch.diagramCaption) {
        lines.push(`*How to read it:* ${ch.diagramCaption}`);
      }
      lines.push('');
    }
  }

  if (lesson.cheatSheet.length > 0) {
    lines.push('---', '', '## Quick Reference & Interview Cheat Sheet', '');
    for (const item of lesson.cheatSheet) {
      lines.push(`### ${item.title} (${item.category})`);
      lines.push(item.explanation);
      if (item.code) {
        lines.push('', '```', item.code, '```');
      }
      lines.push('');
    }
  }

  if (lesson.quiz.length > 0) {
    lines.push('---', '', '## Comprehension Quiz & Answer Key', '');
    lesson.quiz.forEach((q, idx) => {
      lines.push(`### ${idx + 1}. ${q.question}`);
      q.options.forEach((opt, optIdx) => {
        const marker = optIdx === q.correctIndex ? 'x' : ' ';
        lines.push(`- [${marker}] ${opt}`);
      });
      lines.push('', `**Explanation:** ${q.explanation}`, '');
    });
  }

  const trimmedNotes = personalNotes.trim();
  if (trimmedNotes) {
    lines.push('---', '', '## Personal Study Notes', '', trimmedNotes, '');
  }

  return lines.join('\n').trim() + '\n';
}

export function buildJsonExport(
  lesson: TutorLesson,
  personalNotes = '',
  completedIds: string[] = []
): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      sourceApp: 'Chalkline',
      lesson,
      personalNotes,
      completedChapterIds: completedIds,
    },
    null,
    2
  );
}

export function buildChapterNarrationText(chapter: TutorChapter): string {
  const parts: string[] = [
    `Chapter ${chapter.number}: ${chapter.title}.`,
    ...chapter.blocks
      .filter((b) => b.kind !== 'code')
      .map((b) => {
        if (b.kind === 'visual') return `Looking at the visual: ${b.text}`;
        if (b.kind === 'analogy') return `Here is a quick analogy. ${b.text}`;
        if (b.kind === 'takeaway') return `Key takeaway. ${b.text}`;
        return b.text;
      }),
  ];
  return parts.join(' ');
}

export interface OptimizeScenarioStats {
  filesScanned: number;
  avgFileSizeMb: number;
  queryLatencySec: number;
  bytesReadGb: number;
}

export function computeOptimizeStats(
  mode: 'raw' | 'compacted' | 'zordered'
): OptimizeScenarioStats {
  if (mode === 'raw') {
    return {
      filesScanned: 1200,
      avgFileSizeMb: 4,
      queryLatencySec: 18.4,
      bytesReadGb: 4.8,
    };
  }
  if (mode === 'compacted') {
    return {
      filesScanned: 12,
      avgFileSizeMb: 400,
      queryLatencySec: 4.2,
      bytesReadGb: 4.8,
    };
  }
  return {
    filesScanned: 2,
    avgFileSizeMb: 400,
    queryLatencySec: 0.9,
    bytesReadGb: 0.8,
  };
}
