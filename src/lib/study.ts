import type { AttemptRecord, QuestionRecord } from '../types';

export interface SessionAnswer {
  selected: number;
  correct: boolean;
}

export interface SessionResultSummary {
  total: number;
  correct: number;
  errors: number;
  percent: number;
  wrongQuestionIds: string[];
}

export function computeSessionResult(
  questions: QuestionRecord[],
  answers: Record<string, SessionAnswer>,
): SessionResultSummary {
  const total = questions.length;
  let correctCount = 0;
  const wrongQuestionIds: string[] = [];
  for (const q of questions) {
    const a = answers[q.id];
    if (a?.correct) {
      correctCount++;
    } else {
      wrongQuestionIds.push(q.id);
    }
  }
  const errors = total - correctCount;
  const percent = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  return { total, correct: correctCount, errors, percent, wrongQuestionIds };
}

export function isAnswerCorrect(question: QuestionRecord, selectedOptionIndex: number): boolean {
  return selectedOptionIndex === question.correctOptionIndex;
}

export function buildAttemptRecord(params: {
  id: string;
  question: QuestionRecord;
  sessionId: string;
  selectedOptionIndex: number;
  answeredAt: string;
  mode: 'study' | 'review';
}): AttemptRecord {
  const { id, question, sessionId, selectedOptionIndex, answeredAt, mode } = params;
  return {
    id,
    questionId: question.id,
    documentId: question.documentId,
    sessionId,
    selectedOptionIndex,
    correctOptionIndex: question.correctOptionIndex,
    isCorrect: selectedOptionIndex === question.correctOptionIndex,
    answeredAt,
    mode,
  };
}
