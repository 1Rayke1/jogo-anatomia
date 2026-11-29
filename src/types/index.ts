export interface DocumentRecord {
  id: string;
  name: string;
  fileBlob: Blob;
  size: number;
  pageCount: number;
  importedAt: string; // ISO
  lastOpenedAt?: string; // ISO
  hash?: string;
  progress: number; // 0-100
  thumbnail?: Blob;
}

export interface MarkerPoint {
  x: number; // 0..1 relative to image width
  y: number; // 0..1 relative to image height
}

export type QuestionDifficulty = 'fácil' | 'médio' | 'difícil';

export interface QuestionRecord {
  id: string;
  documentId: string;
  sourcePage: number;
  imageCrop?: Blob;
  prompt: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  tags: string[];
  /** Disciplina ou sistema anatômico (ex: Anatomia Humana, Sistema Esquelético) */
  discipline?: string;
  /** Sistema/região anatômica (ex: Sistema muscular, Membro superior) */
  system?: string;
  /** Tema principal */
  theme?: string;
  /** Subtema */
  subtheme?: string;
  /** Fonte do conteúdo (ex: PDF, aula, livro) */
  source?: string;
  /** Dificuldade opcional */
  difficulty?: QuestionDifficulty | '';
  /** Questão favoritada pelo usuário */
  favorite?: boolean;
  marker?: MarkerPoint | null;
  imagePath?: string;
  validationStatus?: 'validated' | 'provisional' | 'draft';
  markerEmbedded?: boolean;
  createdAt: string; // ISO
  updatedAt: string; // ISO
}

export interface AttemptRecord {
  id: string;
  questionId: string;
  documentId: string;
  sessionId: string;
  selectedOptionIndex: number;
  correctOptionIndex: number;
  isCorrect: boolean;
  answeredAt: string; // ISO
  mode: 'study' | 'review';
}

export interface ReviewItemRecord {
  id: string;
  questionId: string;
  documentId: string;
  addedAt: string; // ISO
  lastWrongAt: string; // ISO
  active: boolean;
}

export interface StudySessionRecord {
  id: string;
  mode: 'study' | 'review' | 'custom';
  questionIds: string[];
  startedAt: string; // ISO
  endedAt?: string; // ISO
  total: number;
  correct: number;
  errors: number;
}

export interface ActiveStudyAnswer {
  selected: number;
  confirmed: boolean;
  correct?: boolean;
}

/** Uma sessão em andamento, armazenada separadamente do histórico concluído. */
export interface ActiveStudySession {
  id: 'current';
  sessionId: string;
  questionIds: string[];
  index: number;
  mode: 'study' | 'review';
  title?: string;
  shuffle: boolean;
  startedAt: string;
  answers: Record<string, ActiveStudyAnswer>;
}

export interface StudyProgressRecord {
  id: string;
  documentId: string;
  page: number;
  questionsAnswered: number;
  correct: number;
  errors: number;
  lastSessionAt?: string; // ISO
}

export type AppView =
  | 'home'
  | 'materials'
  | 'questions'
  | 'study'
  | 'simulados'
  | 'review'
  | 'viewer';
