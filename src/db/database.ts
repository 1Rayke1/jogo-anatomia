import Dexie, { type Table } from 'dexie';
import type {
  AttemptRecord,
  ActiveStudySession,
  DocumentRecord,
  QuestionRecord,
  ReviewItemRecord,
  StudyProgressRecord,
  StudySessionRecord,
} from '../types';

export class AnatomiaDB extends Dexie {
  documents!: Table<DocumentRecord, string>;
  studyProgress!: Table<StudyProgressRecord, string>;
  questions!: Table<QuestionRecord, string>;
  attempts!: Table<AttemptRecord, string>;
  reviewItems!: Table<ReviewItemRecord, string>;
  studySessions!: Table<StudySessionRecord, string>;
  activeStudy!: Table<ActiveStudySession, string>;
  installations!: Table<{ id: string }, string>;

  constructor() {
    super('anatomia-visual-db');

    this.version(1).stores({
      documents: 'id, name, importedAt, lastOpenedAt, hash',
      studyProgress: 'id, documentId, lastSessionAt',
      questions: 'id, documentId, sourcePage, *tags',
    });

    this.version(2)
      .stores({
        documents: 'id, name, importedAt, lastOpenedAt, hash',
        studyProgress: 'id, documentId, lastSessionAt',
        questions: 'id, documentId, sourcePage, theme, createdAt, updatedAt, *tags',
        attempts: 'id, questionId, documentId, sessionId, answeredAt, [questionId+answeredAt]',
        reviewItems: 'id, questionId, documentId, active, lastWrongAt',
        studySessions: 'id, mode, startedAt, endedAt',
      })
      .upgrade(async (tx) => {
        const now = new Date().toISOString();
        await tx
          .table('questions')
          .toCollection()
          .modify((q: Partial<QuestionRecord>) => {
            if (!q.createdAt) q.createdAt = now;
            if (!q.updatedAt) q.updatedAt = q.createdAt;
            if (q.marker === undefined) q.marker = null;
            if (q.theme === undefined) q.theme = '';
            if (!Array.isArray(q.tags)) q.tags = [];
            if (!Array.isArray(q.options)) q.options = [];
          });
      });

    // v3: campos de organização do banco fixo (disciplina/sistema/tema/subtema/fonte/dificuldade/favorito).
    // Migração aditiva - não remove dados existentes.
    this.version(3)
      .stores({
        documents: 'id, name, importedAt, lastOpenedAt, hash',
        studyProgress: 'id, documentId, lastSessionAt',
        questions: 'id, documentId, sourcePage, discipline, system, theme, subtheme, difficulty, favorite, createdAt, updatedAt, *tags',
        attempts: 'id, questionId, documentId, sessionId, answeredAt, [questionId+answeredAt]',
        reviewItems: 'id, questionId, documentId, active, lastWrongAt',
        studySessions: 'id, mode, startedAt, endedAt',
      })
      .upgrade(async (tx) => {
        await tx
          .table('questions')
          .toCollection()
          .modify((q: Partial<QuestionRecord> & Record<string, unknown>) => {
            if (q.discipline === undefined) q.discipline = '';
            if (q.system === undefined) q.system = '';
            if (q.theme === undefined) q.theme = '';
            if (q.subtheme === undefined) q.subtheme = '';
            if (q.source === undefined) q.source = '';
            if (q.difficulty === undefined) q.difficulty = '';
            if (q.favorite === undefined) q.favorite = false;
            if (!Array.isArray(q.tags)) q.tags = [];
          });
      });

    // Aditiva: histórico, respostas e dados de usuários anteriores permanecem intactos.
    this.version(4).stores({ activeStudy: 'id' });
    this.version(5).stores({ installations: 'id' });
  }
}

export const db = new AnatomiaDB();

export function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `id_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}
