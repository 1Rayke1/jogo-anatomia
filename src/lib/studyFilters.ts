import type { QuestionRecord } from '../types';

/** Categorias já existentes no banco funcionam como grupos/regiões sem inventar hierarquias. */
export function filterStudyQuestions(questions: QuestionRecord[], system: string, category: string, onlyUnstudied: boolean, studied: Set<string>) {
  return questions.filter(q => (!system || q.system === system) && (!category || q.theme === category) && (!onlyUnstudied || !studied.has(q.id)));
}
