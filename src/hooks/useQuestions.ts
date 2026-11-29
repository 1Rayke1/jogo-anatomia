import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import type { QuestionRecord } from '../types';

export function useQuestions() {
  const questions = useLiveQuery(
    () => db.questions.orderBy('createdAt').reverse().toArray(),
    [],
  );
  return {
    questions: (questions ?? []) as QuestionRecord[],
    isLoading: questions === undefined,
  };
}
