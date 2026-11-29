export interface QuestionDraft {
  imagePresent: boolean;
  prompt: string;
  options: string[];
  correctOptionIndex: number;
}

export function validateQuestionDraft(draft: QuestionDraft): { ok: true } | { ok: false; error: string } {
  if (!draft.imagePresent) return { ok: false, error: 'Selecione uma imagem para a questão.' };
  if (!draft.prompt.trim()) return { ok: false, error: 'O enunciado é obrigatório.' };
  if (draft.options.length !== 4) return { ok: false, error: 'A questão deve ter 4 alternativas.' };
  if (draft.options.some((o) => !o.trim())) return { ok: false, error: 'Preencha todas as 4 alternativas.' };
  if (!Number.isInteger(draft.correctOptionIndex) || draft.correctOptionIndex < 0 || draft.correctOptionIndex > 3) {
    return { ok: false, error: 'Selecione a alternativa correta.' };
  }
  return { ok: true };
}
