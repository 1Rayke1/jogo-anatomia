/// <reference types="node" />
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { importVisualBank, parseVisualBank } from './visualBank';
import { db } from '../db/database';
import data from '../data/visual-questions.json';
import review from '../data/visual-review.json';
import { getVisualReview } from './visualReview';
import { filterStudyQuestions } from './studyFilters';

describe('conteúdo local', () => {
  it('tem IDs únicos, quatro alternativas distintas e imagens acessíveis', () => {
    const questions = parseVisualBank(data);
    expect(questions.length).toBe(292);
    expect(Object.keys(review)).toHaveLength(292);
    expect(new Set(questions.map(q => q.id)).size).toBe(questions.length);
    for (const q of questions) {
      expect(new Set(q.options.map(o => o.trim().toLocaleLowerCase('pt-BR'))).size).toBe(4);
      const path = join(process.cwd(), 'src/data', q.imagePath);
      expect(existsSync(path)).toBe(true);
      const file = readFileSync(path);
      expect(file.length).toBeGreaterThan(100);
      if (q.imagePath.endsWith('.png')) expect(file.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
      else expect(file.subarray(0, 3).toString('hex')).toBe('ffd8ff');
      expect(q.options[q.correctOptionIndex].trim()).not.toBe('');
      expect(q.explanation.trim()).not.toBe('');
      expect(q.validationStatus).toBe('provisional');
      const info = getVisualReview(`visual-bank:${q.id}`);
      expect(info?.page).toBeGreaterThan(0);
      expect(info?.validacaoEspecializada).toBe('pendente');
      expect(['satisfatoria', 'inconclusiva', 'comparada_sem_conclusao']).toContain(info?.visual);
    }
  });

  it('importa o conteúdo real uma única vez preservando progresso local', async () => {
    await db.questions.clear();
    const loadImage = async (path: string) => {
      const bytes = readFileSync(join(process.cwd(), 'src/data', path));
      return new Blob([bytes], { type: path.endsWith('.png') ? 'image/png' : 'image/jpeg' });
    };
    const count = parseVisualBank(data).length;
    expect((await importVisualBank(db, data, loadImage)).imported).toBe(count);
    const id = `visual-bank:${data[0].id}`;
    const all = await db.questions.toArray();
    expect((await db.questions.get(id))?.sourcePage).toBe(10);
    expect((await db.questions.get('visual-bank:nervoso-p110-corpo-caloso'))?.sourcePage).toBe(110);
    expect(filterStudyQuestions(all, 'Sistema muscular', '', false, new Set())).toHaveLength(90);
    const group = filterStudyQuestions(all, 'Sistema muscular', 'Antebraço', false, new Set());
    expect(group).toHaveLength(13);
    expect(filterStudyQuestions(all, 'Sistema muscular', 'Antebraço', true, new Set([group[0].id]))).toHaveLength(12);
    expect(filterStudyQuestions(all, 'Sistema nervoso', 'Antebraço', false, new Set())).toHaveLength(0);
    expect(Object.values(review).filter(r => r.semVinculoDireto)).toHaveLength(14);
    await db.questions.update(id, { favorite: true });
    await db.attempts.add({ id: 'test-attempt', questionId: id, documentId: 'visual-bank', sessionId: 'test-session', selectedOptionIndex: 0, correctOptionIndex: 1, isCorrect: false, answeredAt: new Date().toISOString(), mode: 'study' });
    const result = await importVisualBank(db, data, loadImage);
    expect(result.imported).toBe(0);
    expect(result.existing).toBe(count);
    expect(await db.questions.count()).toBe(count);
    expect((await db.questions.get(id))?.favorite).toBe(true);
    expect(await db.attempts.get('test-attempt')).toBeDefined();
  });
});
