import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../db/database';
import type { QuestionRecord } from '../types';

function makeQuestion(id: string, docId = 'doc1'): QuestionRecord {
  return {
    id,
    documentId: docId,
    sourcePage: 1,
    prompt: `Pergunta ${id}`,
    options: ['A', 'B', 'C', 'D'],
    correctOptionIndex: 0,
    explanation: 'Explicação',
    tags: ['tema'],
    theme: 'Tema',
    marker: { x: 0.5, y: 0.5 },
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
}

beforeEach(async () => {
  await db.transaction('rw', [db.documents, db.questions, db.attempts, db.reviewItems, db.studySessions, db.studyProgress], async () => {
    await Promise.all([
      db.documents.clear(),
      db.questions.clear(),
      db.attempts.clear(),
      db.reviewItems.clear(),
      db.studySessions.clear(),
      db.studyProgress.clear(),
    ]);
  });
});

describe('database', () => {
  it('persists and reads questions', async () => {
    const q = makeQuestion('q1');
    await db.questions.add(q);
    const loaded = await db.questions.get('q1');
    expect(loaded?.prompt).toBe('Pergunta q1');
    expect(loaded?.marker).toEqual({ x: 0.5, y: 0.5 });
    expect(loaded?.theme).toBe('Tema');
  });

  it('persists attempts and review items', async () => {
    await db.questions.add(makeQuestion('q1'));
    await db.attempts.add({
      id: 'a1',
      questionId: 'q1',
      documentId: 'doc1',
      sessionId: 's1',
      selectedOptionIndex: 1,
      correctOptionIndex: 0,
      isCorrect: false,
      answeredAt: '2026-01-02T00:00:00.000Z',
      mode: 'study',
    });
    await db.reviewItems.add({
      id: 'r1',
      questionId: 'q1',
      documentId: 'doc1',
      addedAt: '2026-01-02T00:00:00.000Z',
      lastWrongAt: '2026-01-02T00:00:00.000Z',
      active: true,
    });

    expect(await db.attempts.where('questionId').equals('q1').count()).toBe(1);
    const review = await db.reviewItems.where('questionId').equals('q1').first();
    expect(review?.active).toBe(true);
  });

  it('removes related attempts and review items when deleting a question', async () => {
    await db.questions.add(makeQuestion('q1'));
    await db.attempts.add({
      id: 'a1', questionId: 'q1', documentId: 'doc1', sessionId: 's1',
      selectedOptionIndex: 1, correctOptionIndex: 0, isCorrect: false,
      answeredAt: '2026-01-02T00:00:00.000Z', mode: 'study',
    });
    await db.reviewItems.add({
      id: 'r1', questionId: 'q1', documentId: 'doc1',
      addedAt: '2026-01-02T00:00:00.000Z', lastWrongAt: '2026-01-02T00:00:00.000Z', active: true,
    });

    await db.transaction('rw', [db.questions, db.attempts, db.reviewItems], async () => {
      await db.questions.delete('q1');
      await db.attempts.where('questionId').equals('q1').delete();
      await db.reviewItems.where('questionId').equals('q1').delete();
    });

    expect(await db.questions.get('q1')).toBeUndefined();
    expect(await db.attempts.where('questionId').equals('q1').count()).toBe(0);
    expect(await db.reviewItems.where('questionId').equals('q1').count()).toBe(0);
  });

  it('persists question metadata and favorite flag', async () => {
    const now = new Date().toISOString();
    await db.questions.add({
      id: 'q-meta',
      documentId: 'doc-1',
      sourcePage: 2,
      prompt: 'Qual estrutura está indicada?',
      options: ['A', 'B', 'C', 'D'],
      correctOptionIndex: 1,
      explanation: 'Explicação',
      tags: ['Anatomia', 'Esquelético', 'Fêmur'],
      discipline: 'Anatomia Humana',
      system: 'Sistema esquelético',
      theme: 'Fêmur',
      subtheme: 'Acidentes ósseos',
      source: 'Aula 1',
      difficulty: 'médio',
      favorite: true,
      marker: { x: 0.2, y: 0.3 },
      createdAt: now,
      updatedAt: now,
    });
    const q = await db.questions.get('q-meta');
    expect(q?.discipline).toBe('Anatomia Humana');
    expect(q?.system).toBe('Sistema esquelético');
    expect(q?.subtheme).toBe('Acidentes ósseos');
    expect(q?.source).toBe('Aula 1');
    expect(q?.difficulty).toBe('médio');
    expect(q?.favorite).toBe(true);
    await db.questions.update('q-meta', { favorite: false });
    expect((await db.questions.get('q-meta'))?.favorite).toBe(false);
  });

  it('removes related data when deleting a document', async () => {
    await db.documents.add({
      id: 'doc1', name: 'A.pdf', fileBlob: new Blob(['pdf']), size: 3, pageCount: 1,
      importedAt: '2026-01-01T00:00:00.000Z', progress: 0,
    });
    await db.questions.add(makeQuestion('q1', 'doc1'));
    await db.attempts.add({
      id: 'a1', questionId: 'q1', documentId: 'doc1', sessionId: 's1',
      selectedOptionIndex: 0, correctOptionIndex: 0, isCorrect: true,
      answeredAt: '2026-01-02T00:00:00.000Z', mode: 'study',
    });
    await db.reviewItems.add({
      id: 'r1', questionId: 'q1', documentId: 'doc1',
      addedAt: '2026-01-02T00:00:00.000Z', lastWrongAt: '2026-01-02T00:00:00.000Z', active: false,
    });

    await db.transaction('rw', [db.documents, db.questions, db.attempts, db.reviewItems, db.studyProgress], async () => {
      await db.documents.delete('doc1');
      await db.questions.where('documentId').equals('doc1').delete();
      await db.attempts.where('documentId').equals('doc1').delete();
      await db.reviewItems.where('documentId').equals('doc1').delete();
      await db.studyProgress.where('documentId').equals('doc1').delete();
    });

    expect(await db.documents.get('doc1')).toBeUndefined();
    expect(await db.questions.where('documentId').equals('doc1').count()).toBe(0);
    expect(await db.attempts.where('documentId').equals('doc1').count()).toBe(0);
    expect(await db.reviewItems.where('documentId').equals('doc1').count()).toBe(0);
  });
});
