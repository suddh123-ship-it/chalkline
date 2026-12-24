export type DiagramKind =
  | 'spark-architecture'
  | 'control-data-plane'
  | 'lakehouse-comparison'
  | 'adls-service-principal'
  | 'magic-commands'
  | 'autoloader-flow'
  | 'delta-time-travel'
  | 'optimize-zorder';

export interface ScriptBlock {
  kind: 'say' | 'visual' | 'analogy' | 'code' | 'takeaway';
  label?: string;
  text: string;
  codeLanguage?: string;
}

export interface TutorChapter {
  id: string;
  number: number;
  title: string;
  timestamp: string;
  startSeconds: number;
  sectionGroup: string;
  summary: string;
  diagram?: DiagramKind;
  diagramTitle?: string;
  diagramCaption?: string;
  blocks: ScriptBlock[];
  keyTerms: string[];
}

export interface StudyCheatItem {
  id: string;
  category: string;
  title: string;
  code?: string;
  explanation: string;
}

export interface QuizQuestion {
  id: string;
  chapterId: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TutorLesson {
  id: string;
  youtubeId: string;
  youtubeUrl: string;
  title: string;
  creator: string;
  durationLabel: string;
  audienceLevel: string;
  overview: string;
  chapters: TutorChapter[];
  cheatSheet: StudyCheatItem[];
  quiz: QuizQuestion[];
  isCustom?: boolean;
  sources?: Array<{ title?: string; url: string }>;
}

export type ActiveTab = 'script' | 'diagrams' | 'notes' | 'quiz';
export type ChapterFilter = 'all' | 'diagrams' | 'remaining';

export interface ChatTurn {
  id: string;
  role: 'user' | 'tutor';
  text: string;
  chapterTitle?: string;
}
