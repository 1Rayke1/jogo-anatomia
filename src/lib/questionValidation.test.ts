import { describe, expect, it } from 'vitest';
import { validateQuestionDraft } from './questionValidation';

const base = {
  imagePresent: true,
  prompt: 'Qual estrutura está indicada?',
  options: ['A', 'B', 'C', 'D'],
  correctOptionIndex: 1,
};

describe('validateQuestionDraft', () => {
  it('accepts a valid draft', () => {
    expect(validateQuestionDraft(base)).toEqual({ ok: true });
  });

  it('rejects missing image', () => {
    expect(validateQuestionDraft({ ...base, imagePresent: false }).ok).toBe(false);
  });

  it('rejects empty prompt', () => {
    expect(validateQuestionDraft({ ...base, prompt: '   ' }).ok).toBe(false);
  });

  it('rejects empty alternative', () => {
    expect(validateQuestionDraft({ ...base, options: ['A', '', 'C', 'D'] }).ok).toBe(false);
  });

  it('rejects wrong number of options', () => {
    expect(validateQuestionDraft({ ...base, options: ['A', 'B', 'C'] }).ok).toBe(false);
  });

  it('rejects invalid correct index', () => {
    expect(validateQuestionDraft({ ...base, correctOptionIndex: 4 }).ok).toBe(false);
    expect(validateQuestionDraft({ ...base, correctOptionIndex: -1 }).ok).toBe(false);
  });
});
