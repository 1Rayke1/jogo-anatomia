import { describe, expect, it } from 'vitest';
import { buildAttemptRecord, computeSessionResult, isAnswerCorrect } from './study';
import type { QuestionRecord } from '../types';

function q(id: string, correctOptionIndex = 0): QuestionRecord {
  return {
    id,
    documentId: 'doc1',
    sourcePage: 1,
    prompt: `Q ${id}`,
    options: ['A', 'B', 'C', 'D'],
    correctOptionIndex,
    explanation: '',
    tags: [],
    theme: '',
    marker: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
}

describe('study helpers', () => {
  it('computes session result correctly', () => {
    const questions = [q('q1', 0), q('q2', 1), q('q3', 2), q('q4', 3)];
    const answers = {
      q1: { selected: 0, correct: true },
      q2: { selected: 0, correct: false },
      q3: { selected: 2, correct: true },
      // q4 unanswered counts as wrong
    };
    const r = computeSessionResult(questions, answers);
    expect(r.total).toBe(4);
    expect(r.correct).toBe(2);
    expect(r.errors).toBe(2);
    expect(r.percent).toBe(50);
    expect(r.wrongQuestionIds).toEqual(['q2', 'q4']);
  });

  it('returns 0 percent for empty session', () => {
    expect(computeSessionResult([], {})).toEqual({ total: 0, correct: 0, errors: 0, percent: 0, wrongQuestionIds: [] });
  });

  it('checks answer correctness', () => {
    const question = q('q1', 2);
    expect(isAnswerCorrect(question, 2)).toBe(true);
    expect(isAnswerCorrect(question, 1)).toBe(false);
  });

  it('builds attempt record', () => {
    const question = q('q1', 2);
    const attempt = buildAttemptRecord({
      id: 'a1',
      question,
      sessionId: 's1',
      selectedOptionIndex: 2,
      answeredAt: '2026-01-02T00:00:00.000Z',
      mode: 'study',
    });
    expect(attempt).toMatchObject({
      id: 'a1',
      questionId: 'q1',
      documentId: 'doc1',
      sessionId: 's1',
      selectedOptionIndex: 2,
      correctOptionIndex: 2,
      isCorrect: true,
      mode: 'study',
    });
  });
});
