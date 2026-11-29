import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../db/database';
import type { QuestionRecord } from '../types';
import { ActiveSessionConflict, beginActiveStudy, confirmActiveAnswer, finishActiveStudy, moveActiveStudy, selectActiveAnswer } from './activeStudy';

function question(id: string): QuestionRecord {
  return { id, documentId: 'doc', sourcePage: 1, prompt: id, options: ['A', 'B', 'C', 'D'], correctOptionIndex: 0, explanation: '', tags: [], createdAt: '2026-01-01', updatedAt: '2026-01-01' };
}

beforeEach(async () => {
  await db.activeStudy.clear(); await db.questions.clear(); await db.attempts.clear(); await db.reviewItems.clear(); await db.studySessions.clear();
  await db.questions.bulkAdd([question('q1'), question('q2')]);
});

describe('sessão em andamento persistente', () => {
  it('retoma seleção não confirmada e posição após fechar e reabrir a conexão', async () => {
    const session = await beginActiveStudy(db, { questionIds: ['q1', 'q2'], mode: 'review', title: 'Teste', shuffle: false });
    await selectActiveAnswer(db, session.sessionId, 'q1', 1);
    db.close(); await db.open();
    let restored = await db.activeStudy.get('current');
    expect(restored).toMatchObject({ sessionId: session.sessionId, index: 0, mode: 'review', title: 'Teste', shuffle: false, answers: { q1: { selected: 1, confirmed: false } } });
    await confirmActiveAnswer(db, session.sessionId, 'q1');
    await moveActiveStudy(db, session.sessionId, 'q1', 1);
    await selectActiveAnswer(db, session.sessionId, 'q2', 2);
    db.close(); await db.open();
    restored = await db.activeStudy.get('current');
    expect(restored).toMatchObject({ index: 1, answers: { q1: { selected: 1, confirmed: true, correct: false }, q2: { selected: 2, confirmed: false } } });
    await moveActiveStudy(db, session.sessionId, 'q2', -1);
    expect((await db.activeStudy.get('current'))?.answers.q1).toEqual({ selected: 1, confirmed: true, correct: false });
    await moveActiveStudy(db, session.sessionId, 'q1', 1);
    expect((await db.activeStudy.get('current'))?.answers.q2).toEqual({ selected: 2, confirmed: false });
  });

  it('não duplica tentativa, protege sessão existente e conclui atomicamente', async () => {
    const session = await beginActiveStudy(db, { questionIds: ['q1', 'q2'], mode: 'study' });
    await expect(beginActiveStudy(db, { questionIds: ['q1'], mode: 'study' })).rejects.toBeInstanceOf(ActiveSessionConflict);
    await expect(beginActiveStudy(db, { questionIds: ['q1'], mode: 'study' }, 'outro-id')).rejects.toBeInstanceOf(ActiveSessionConflict);
    await selectActiveAnswer(db, session.sessionId, 'q1', 0);
    await Promise.all([confirmActiveAnswer(db, session.sessionId, 'q1'), confirmActiveAnswer(db, session.sessionId, 'q1')]);
    expect(await db.attempts.count()).toBe(1);
    await moveActiveStudy(db, session.sessionId, 'q1', 1);
    await expect(finishActiveStudy(db, session.sessionId, 'q2')).rejects.toThrow();
    await selectActiveAnswer(db, session.sessionId, 'q2', 1);
    await confirmActiveAnswer(db, session.sessionId, 'q2');
    const result = await finishActiveStudy(db, session.sessionId, 'q2');
    expect(result).toMatchObject({ total: 2, correct: 1, errors: 1 });
    expect(await db.activeStudy.get('current')).toBeUndefined();
    expect(await db.studySessions.count()).toBe(1);
    await expect(finishActiveStudy(db, session.sessionId, 'q2')).rejects.toThrow();
    db.close(); await db.open();
    expect(await db.studySessions.count()).toBe(1);
    expect(await db.attempts.count()).toBe(2);
    expect(await db.reviewItems.count()).toBe(1);
  });

  it('só substitui a sessão identificada e não apaga respostas registradas', async () => {
    const old = await beginActiveStudy(db, { questionIds: ['q1'], mode: 'study' });
    await selectActiveAnswer(db, old.sessionId, 'q1', 0);
    await confirmActiveAnswer(db, old.sessionId, 'q1');
    const next = await beginActiveStudy(db, { questionIds: ['q2'], mode: 'review' }, old.sessionId);
    expect(next.sessionId).not.toBe(old.sessionId);
    expect(await db.attempts.count()).toBe(1);
    await expect(moveActiveStudy(db, old.sessionId, 'q1', 1)).rejects.toThrow();
    expect((await db.activeStudy.get('current'))?.sessionId).toBe(next.sessionId);
  });

  it('preserva a sessão se uma questão tiver sido excluída', async () => {
    const session = await beginActiveStudy(db, { questionIds: ['q1'], mode: 'study' });
    await selectActiveAnswer(db, session.sessionId, 'q1', 0);
    await confirmActiveAnswer(db, session.sessionId, 'q1');
    await db.questions.delete('q1');
    await expect(finishActiveStudy(db, session.sessionId, 'q1')).rejects.toThrow('removida');
    expect(await db.activeStudy.get('current')).toBeDefined();
    expect(await db.studySessions.count()).toBe(0);
  });
});
