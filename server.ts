import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

function extractYouTubeId(input: string): string | null {
  const trimmed = String(input ?? '').trim();
  if (!trimmed) return null;
  if (YOUTUBE_ID_REGEX.test(trimmed)) return trimmed;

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
      if (vParam && YOUTUBE_ID_REGEX.test(vParam)) return vParam;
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

function parseTimestampToSeconds(timestamp: string): number {
  const parts = String(timestamp ?? '')
    .trim()
    .split(':')
    .map((n) => Number(n));
  if (parts.some((n) => !Number.isFinite(n) || n < 0)) return 0;
  if (parts.length === 3) return Math.floor(parts[0] * 3600 + parts[1] * 60 + parts[2]);
  if (parts.length === 2) return Math.floor(parts[0] * 60 + parts[1]);
  return parts.length === 1 ? Math.floor(parts[0]) : 0;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please check the key in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function formatApiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('GEMINI_API_KEY is not configured')) {
    return { status: 500, message: raw };
  }
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      message: 'API key was rejected. Please verify your key in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Rate limit or quota reached. Please wait a moment and try again.',
    };
  }
  return { status: 500, message: raw || 'Unable to generate tutor content right now.' };
}

const LESSON_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    creator: { type: 'string' },
    durationLabel: { type: 'string' },
    audienceLevel: { type: 'string' },
    overview: { type: 'string' },
    chapters: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          timestamp: { type: 'string' },
          sectionGroup: { type: 'string' },
          summary: { type: 'string' },
          keyTerms: { type: 'array', items: { type: 'string' } },
          blocks: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                kind: { type: 'string', enum: ['say', 'visual', 'analogy', 'code', 'takeaway'] },
                label: { type: 'string' },
                text: { type: 'string' },
                codeLanguage: { type: 'string' },
              },
              required: ['kind', 'text'],
            },
          },
        },
        required: ['title', 'timestamp', 'sectionGroup', 'summary', 'keyTerms', 'blocks'],
      },
    },
    cheatSheet: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          category: { type: 'string' },
          title: { type: 'string' },
          code: { type: 'string' },
          explanation: { type: 'string' },
        },
        required: ['category', 'title', 'explanation'],
      },
    },
    quiz: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          question: { type: 'string' },
          options: { type: 'array', items: { type: 'string' } },
          correctIndex: { type: 'integer' },
          explanation: { type: 'string' },
        },
        required: ['question', 'options', 'correctIndex', 'explanation'],
      },
    },
  },
  required: ['title', 'creator', 'durationLabel', 'audienceLevel', 'overview', 'chapters', 'cheatSheet', 'quiz'],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/tutor/generate', async (req, res) => {
    const youtubeUrl = String(req.body?.youtubeUrl ?? '').trim();
    const youtubeId = extractYouTubeId(youtubeUrl);

    if (!youtubeId) {
      res.status(400).json({
        error: 'Please enter a valid YouTube URL (for example, https://youtu.be/... or youtube.com/watch?v=...).',
      });
      return;
    }

    try {
      const ai = getGeminiClient();

      // Step 1: Gather real metadata, chapters, concepts, and diagrams via Google Search grounding
      const researchInteraction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Look up the YouTube video with ID "${youtubeId}" (URL: https://www.youtube.com/watch?v=${youtubeId}). Gather its exact title, creator/channel name, approximate duration, chapter timestamps, and a detailed list of all concepts, charts, and diagrams taught in the video.`,
        tools: [{ type: 'google_search' }],
        store: false,
      });

      const researchNotes = researchInteraction.output_text ?? '';
      const sources: Array<{ url: string; title?: string }> = [];
      for (const step of researchInteraction.steps ?? []) {
        if (step.type === 'model_output') {
          for (const block of step.content ?? []) {
            if (block.type === 'text') {
              for (const ann of block.annotations ?? []) {
                if (ann.type === 'url_citation' && ann.url) {
                  sources.push({ url: ann.url, title: ann.title });
                }
              }
            }
          }
        }
      }

      // Step 2: Convert grounded research into a complete conversational tutor script as strict JSON
      const scriptInteraction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction:
          'You are a warm, crystal-clear human tutor sitting beside a student. Write a natural, conversational spoken script explaining every concept, chart, and diagram from the researched video. Avoid robotic jargon and bullet walls. Return valid JSON matching the requested schema.',
        input: `Create a structured conversational tutor script for YouTube video ID "${youtubeId}".\n\nGrounded research notes:\n${researchNotes}\n\nProduce 5 to 8 rich chapters, each with 3 to 5 blocks (mix of "say", "visual", "analogy", optional "code", and a crisp "takeaway"), plus 4 to 6 cheat sheet items and 4 multiple-choice quiz questions (4 options each, 0-based correctIndex). Be honest about timestamps if not published verbatim.`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: LESSON_SCHEMA,
        },
        store: false,
      });

      const rawJson = scriptInteraction.output_text?.trim();
      if (!rawJson) {
        throw new Error('Model returned an empty script response.');
      }
      const parsed = JSON.parse(rawJson);

      const lesson = {
        id: `custom-${youtubeId}-${Date.now()}`,
        youtubeId,
        youtubeUrl: `https://youtu.be/${youtubeId}`,
        title: parsed.title,
        creator: parsed.creator,
        durationLabel: parsed.durationLabel,
        audienceLevel: parsed.audienceLevel,
        overview: parsed.overview,
        isCustom: true,
        sources: sources.slice(0, 5),
        chapters: (parsed.chapters ?? []).map((ch: Record<string, unknown>, idx: number) => ({
          id: `custom-ch-${idx + 1}`,
          number: idx + 1,
          title: String(ch.title ?? `Chapter ${idx + 1}`),
          timestamp: String(ch.timestamp ?? '0:00'),
          startSeconds: parseTimestampToSeconds(String(ch.timestamp ?? '0:00')),
          sectionGroup: String(ch.sectionGroup ?? 'Lesson'),
          summary: String(ch.summary ?? ''),
          keyTerms: Array.isArray(ch.keyTerms) ? ch.keyTerms.map(String) : [],
          blocks: Array.isArray(ch.blocks) ? ch.blocks : [],
        })),
        cheatSheet: (parsed.cheatSheet ?? []).map((item: Record<string, unknown>, idx: number) => ({
          id: `custom-cs-${idx + 1}`,
          category: String(item.category ?? 'Core Concept'),
          title: String(item.title ?? ''),
          code: item.code ? String(item.code) : undefined,
          explanation: String(item.explanation ?? ''),
        })),
        quiz: (parsed.quiz ?? []).map((q: Record<string, unknown>, idx: number) => ({
          id: `custom-q-${idx + 1}`,
          chapterId: `custom-ch-${Math.min(idx + 1, (parsed.chapters ?? []).length || 1)}`,
          question: String(q.question ?? ''),
          options: Array.isArray(q.options) ? q.options.map(String) : [],
          correctIndex: Number.isInteger(q.correctIndex) ? Number(q.correctIndex) : 0,
          explanation: String(q.explanation ?? ''),
        })),
      };

      res.json({ lesson });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/tutor/ask', async (req, res) => {
    const question = String(req.body?.question ?? '').trim();
    const videoTitle = String(req.body?.videoTitle ?? '').trim();
    const chapterTitle = String(req.body?.chapterTitle ?? '').trim();
    const chapterSummary = String(req.body?.chapterSummary ?? '').trim();

    if (!question) {
      res.status(400).json({ error: 'Please enter a question for the tutor.' });
      return;
    }

    try {
      const ai = getGeminiClient();
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction:
          'You are a friendly, patient human tutor explaining concepts from a video lesson. Respond conversationally in 2 short paragraphs or less, using a clear everyday analogy when helpful. Avoid fluff, code dumps unless asked, or lecturing.',
        input: `Video: ${videoTitle}\nCurrent Chapter: ${chapterTitle}\nChapter Context: ${chapterSummary}\n\nStudent Question: ${question}`,
        store: false,
      });

      const answer = interaction.output_text?.trim();
      if (!answer) {
        throw new Error('The tutor returned an empty reply.');
      }

      res.json({ answer });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT ?? 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Chalkline server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
