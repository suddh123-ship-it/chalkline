import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildChapterNarrationText,
  buildJsonExport,
  buildMarkdownExport,
  calculateQuizScore,
  computeOptimizeStats,
  estimateReadingMinutes,
  extractYouTubeId,
  filterChapters,
  formatTimestamp,
  parseTimestampToSeconds,
} from './tutorUtils';
import type { QuizQuestion, TutorChapter, TutorLesson } from '../types/tutor';

const SAMPLE_CHAPTERS: TutorChapter[] = [
  {
    id: 'c1',
    number: 1,
    title: 'Spark Architecture',
    timestamp: '11:26',
    startSeconds: 686,
    sectionGroup: 'Foundations',
    summary: 'Driver coordinates worker nodes via cluster manager.',
    diagram: 'spark-architecture',
    diagramTitle: 'Spark Cluster Execution Flow',
    blocks: [
      { kind: 'say', text: 'Let us walk through how the driver sends tasks to executors.' },
      { kind: 'code', codeLanguage: 'python', text: 'df.count()' },
    ],
    keyTerms: ['Driver', 'Executor', 'Cluster Manager'],
  },
  {
    id: 'c2',
    number: 2,
    title: 'Magic Commands',
    timestamp: '58:23',
    startSeconds: 3503,
    sectionGroup: 'Workspace',
    summary: 'Switch between Python, SQL, and shell commands inside one notebook.',
    blocks: [{ kind: 'say', text: 'Percent SQL lets you query temp views instantly.' }],
    keyTerms: ['%sql', '%python', '%fs'],
  },
  {
    id: 'c3',
    number: 3,
    title: 'Delta Lake Time Travel',
    timestamp: '2:15:00',
    startSeconds: 8100,
    sectionGroup: 'Delta Lake',
    summary: 'Query historical snapshots using the transaction log.',
    diagram: 'delta-time-travel',
    blocks: [{ kind: 'takeaway', text: 'Delta appends new Parquet files and logs state changes.' }],
    keyTerms: ['_delta_log', 'VERSION AS OF'],
  },
];

test('extractYouTubeId handles standard, short, embed, shorts, and invalid inputs', () => {
  assert.equal(extractYouTubeId('https://youtu.be/7pee6_Sq3VY?si=-djoqhZtjUvju1OW'), '7pee6_Sq3VY');
  assert.equal(extractYouTubeId('https://www.youtube.com/watch?v=7pee6_Sq3VY&t=42s'), '7pee6_Sq3VY');
  assert.equal(extractYouTubeId('https://www.youtube.com/embed/7pee6_Sq3VY'), '7pee6_Sq3VY');
  assert.equal(extractYouTubeId('https://youtube.com/shorts/7pee6_Sq3VY'), '7pee6_Sq3VY');
  assert.equal(extractYouTubeId('7pee6_Sq3VY'), '7pee6_Sq3VY');
  assert.equal(extractYouTubeId(''), null);
  assert.equal(extractYouTubeId('https://example.com/not-youtube'), null);
  assert.equal(extractYouTubeId('https://youtu.be/short'), null);
});

test('formatTimestamp and parseTimestampToSeconds round-trip correctly', () => {
  assert.equal(formatTimestamp(0), '0:00');
  assert.equal(formatTimestamp(421), '7:01');
  assert.equal(formatTimestamp(4129), '1:08:49');
  assert.equal(parseTimestampToSeconds('0:00'), 0);
  assert.equal(parseTimestampToSeconds('11:26'), 686);
  assert.equal(parseTimestampToSeconds('1:39:30'), 5970);
  assert.equal(parseTimestampToSeconds('invalid'), 0);
});

test('filterChapters filters by search term, diagram availability, and completion state', () => {
  const completed = new Set(['c1']);
  assert.equal(filterChapters(SAMPLE_CHAPTERS, '', 'all', completed).length, 3);
  assert.deepEqual(
    filterChapters(SAMPLE_CHAPTERS, '', 'diagrams', completed).map((c) => c.id),
    ['c1', 'c3']
  );
  assert.deepEqual(
    filterChapters(SAMPLE_CHAPTERS, '', 'remaining', completed).map((c) => c.id),
    ['c2', 'c3']
  );
  assert.deepEqual(
    filterChapters(SAMPLE_CHAPTERS, 'delta', 'all', completed).map((c) => c.id),
    ['c3']
  );
  assert.deepEqual(
    filterChapters(SAMPLE_CHAPTERS, 'executors', 'all', completed).map((c) => c.id),
    ['c1']
  );
});

test('estimateReadingMinutes computes positive rounded minutes', () => {
  assert.equal(estimateReadingMinutes([]), 0);
  assert.equal(estimateReadingMinutes(SAMPLE_CHAPTERS, 185), 1);
});

test('calculateQuizScore tallies answered, correct, and percentage accurately', () => {
  const qs: QuizQuestion[] = [
    { id: 'q1', chapterId: 'c1', question: 'Q1', options: ['A', 'B'], correctIndex: 1, explanation: 'B' },
    { id: 'q2', chapterId: 'c2', question: 'Q2', options: ['A', 'B'], correctIndex: 0, explanation: 'A' },
    { id: 'q3', chapterId: 'c3', question: 'Q3', options: ['A', 'B'], correctIndex: 0, explanation: 'A' },
  ];
  assert.deepEqual(calculateQuizScore(qs, {}), { answered: 0, correct: 0, total: 3, percent: 0 });
  assert.deepEqual(calculateQuizScore(qs, { q1: 1, q2: 1 }), {
    answered: 2,
    correct: 1,
    total: 3,
    percent: 33,
  });
  assert.deepEqual(calculateQuizScore(qs, { q1: 1, q2: 0, q3: 0 }), {
    answered: 3,
    correct: 3,
    total: 3,
    percent: 100,
  });
});

test('buildMarkdownExport and buildChapterNarrationText format tutor content cleanly', () => {
  const lesson: TutorLesson = {
    id: 'l1',
    youtubeId: '7pee6_Sq3VY',
    youtubeUrl: 'https://youtu.be/7pee6_Sq3VY',
    title: 'Databricks Tutorial',
    creator: 'Ansh Lamba',
    durationLabel: '4h+',
    audienceLevel: 'Beginner to Intermediate',
    overview: 'Learn Spark and Databricks end-to-end.',
    chapters: SAMPLE_CHAPTERS,
    cheatSheet: [
      { id: 'cs1', category: 'Spark', title: 'Lazy Eval', explanation: 'Actions trigger jobs.' },
    ],
    quiz: [
      {
        id: 'q1',
        chapterId: 'c1',
        question: 'What triggers execution?',
        options: ['Transformation', 'Action'],
        correctIndex: 1,
        explanation: 'Actions launch jobs.',
      },
    ],
  };

  const md = buildMarkdownExport(lesson, 'Remember to check _delta_log.');
  assert.ok(md.includes('# Databricks Tutorial'));
  assert.ok(md.includes('## 01. Spark Architecture (11:26)'));
  assert.ok(md.includes('```python'));
  assert.ok(md.includes('## Quick Reference & Interview Cheat Sheet'));
  assert.ok(md.includes('## Comprehension Quiz & Answer Key'));
  assert.ok(md.includes('- [x] Action'));
  assert.ok(md.includes('## Personal Study Notes'));
  assert.ok(md.includes('Remember to check _delta_log.'));

  const json = JSON.parse(buildJsonExport(lesson, 'My notes', ['c1']));
  assert.equal(json.sourceApp, 'Chalkline');
  assert.equal(json.personalNotes, 'My notes');
  assert.deepEqual(json.completedChapterIds, ['c1']);
  assert.equal(json.lesson.chapters.length, 3);

  const narration = buildChapterNarrationText(SAMPLE_CHAPTERS[0]);
  assert.ok(narration.includes('Chapter 1: Spark Architecture.'));
  assert.ok(!narration.includes('df.count()'));
});

test('computeOptimizeStats returns strictly decreasing latency and files scanned', () => {
  const raw = computeOptimizeStats('raw');
  const compacted = computeOptimizeStats('compacted');
  const zordered = computeOptimizeStats('zordered');

  assert.ok(compacted.filesScanned < raw.filesScanned);
  assert.ok(zordered.filesScanned < compacted.filesScanned);
  assert.ok(zordered.queryLatencySec < compacted.queryLatencySec);
  assert.ok(compacted.queryLatencySec < raw.queryLatencySec);
  assert.ok(zordered.bytesReadGb < compacted.bytesReadGb);
});
