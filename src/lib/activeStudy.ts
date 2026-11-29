import type { AnatomiaDB } from '../db/database';
import { createId } from '../db/database';
import type { ActiveStudySession } from '../types';
import type { StudyLaunchConfig } from '../App';
import { buildAttemptRecord, computeSessionResult } from './study';

export class ActiveSessionConflict extends Error {
  constructor() { super('Já existe uma sessão em andamento. Retome-a ou confirme sua substituição.'); }
}

function shuffled(ids: string[]) {
  const result = [...ids];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export async function beginActiveStudy(database: AnatomiaDB, config: StudyLaunchConfig, replaceSessionId?: string) {
  if (!config.questionIds.length || new Set(config.questionIds).size !== config.questionIds.length) throw new Error('Seleção de questões inválida.');
  return database.transaction('rw', [database.activeStudy, database.questions], async () => {
    const existing = await database.activeStudy.get('current');
    // A confirmação vale apenas para a sessão que o usuário efetivamente viu.
    if (existing && existing.sessionId !== replaceSessionId) throw new ActiveSessionConflict();
    if (!existing && replaceSessionId) throw new ActiveSessionConflict();
    const questions = await database.questions.bulkGet(config.questionIds);
    if (questions.some(q => !q)) throw new Error('Uma ou mais questões selecionadas não estão disponíveis.');
    const session: ActiveStudySession = { id: 'current', sessionId: createId(), questionIds: config.shuffle ? shuffled(config.questionIds) : [...config.questionIds], index: 0, mode: config.mode, title: config.title, shuffle: !!config.shuffle, startedAt: new Date().toISOString(), answers: {} };
    await database.activeStudy.put(session);
    return session;
  });
}

async function current(database: AnatomiaDB, sessionId: string, questionId: string) {
  const session = await database.activeStudy.get('current');
  if (!session || session.sessionId !== sessionId || session.questionIds[session.index] !== questionId) throw new Error('A sessão mudou. Confira a questão atual e tente novamente.');
  return session;
}

export async function selectActiveAnswer(database: AnatomiaDB, sessionId: string, questionId: string, selected: number) {
  return database.transaction('rw', [database.activeStudy, database.questions], async () => {
    const session = await current(database, sessionId, questionId);
    const question = await database.questions.get(questionId);
    if (!question || !Number.isInteger(selected) || selected < 0 || selected >= question.options.length) throw new Error('Alternativa ou questão indisponível.');
    if (session.answers[questionId]?.confirmed) throw new Error('Esta resposta já foi confirmada.');
    session.answers[questionId] = { selected, confirmed: false };
    await database.activeStudy.put(session);
  });
}

export async function confirmActiveAnswer(database: AnatomiaDB, sessionId: string, questionId: string) {
  return database.transaction('rw', [database.activeStudy, database.questions, database.attempts, database.reviewItems], async () => {
    const session = await current(database, sessionId, questionId);
    const answer = session.answers[questionId];
    const question = await database.questions.get(questionId);
    if (!question || !answer || answer.selected < 0 || answer.selected >= question.options.length) throw new Error('Questão ou alternativa não disponível.');
    if (answer.confirmed) return; // Idempotência, inclusive em cliques concorrentes.
    const now = new Date().toISOString();
    const attempt = buildAttemptRecord({ id: `${session.sessionId}:${questionId}`, question, sessionId, selectedOptionIndex: answer.selected, answeredAt: now, mode: session.mode });
    await database.attempts.add(attempt);
    const review = await database.reviewItems.where('questionId').equals(questionId).first();
    if (!attempt.isCorrect) {
      if (review) await database.reviewItems.update(review.id, { active: true, lastWrongAt: now, documentId: question.documentId });
      else await database.reviewItems.add({ id: createId(), questionId, documentId: question.documentId, addedAt: now, lastWrongAt: now, active: true });
    } else if (session.mode === 'review' && review?.active) await database.reviewItems.update(review.id, { active: false });
    session.answers[questionId] = { selected: answer.selected, confirmed: true, correct: attempt.isCorrect };
    await database.activeStudy.put(session);
  });
}

export async function moveActiveStudy(database: AnatomiaDB, sessionId: string, questionId: string, direction: -1 | 1) {
  return database.transaction('rw', database.activeStudy, async () => {
    const session = await current(database, sessionId, questionId);
    const next = session.index + direction;
    if (next < 0 || next >= session.questionIds.length) throw new Error('Não há questão nessa direção.');
    if (direction === 1 && !session.answers[questionId]?.confirmed) throw new Error('Confirme a resposta antes de avançar.');
    session.index = next;
    await database.activeStudy.put(session);
  });
}

export async function finishActiveStudy(database: AnatomiaDB, sessionId: string, questionId: string) {
  return database.transaction('rw', [database.activeStudy, database.questions, database.studySessions], async () => {
    const session = await current(database, sessionId, questionId);
    if (session.index !== session.questionIds.length - 1 || session.questionIds.some(id => !session.answers[id]?.confirmed)) throw new Error('Responda todas as questões antes de concluir.');
    const questions = await database.questions.bulkGet(session.questionIds);
    if (questions.some(q => !q)) throw new Error('Uma questão da sessão foi removida. A sessão foi preservada; restaure a questão ou inicie outra sessão com confirmação.');
    const answers = Object.fromEntries(Object.entries(session.answers).map(([id, answer]) => [id, { selected: answer.selected, correct: !!answer.correct }]));
    const summary = computeSessionResult(questions.filter(q => q !== undefined), answers);
    const endedAt = new Date().toISOString();
    await database.studySessions.add({ id: session.sessionId, mode: session.mode, questionIds: session.questionIds, startedAt: session.startedAt, endedAt, total: summary.total, correct: summary.correct, errors: summary.errors });
    await database.activeStudy.delete('current');
    return { ...summary, seconds: Math.max(0, Math.round((Date.parse(endedAt) - Date.parse(session.startedAt)) / 1000)), mode: session.mode, questionIds: session.questionIds, shuffle: session.shuffle };
  });
}
