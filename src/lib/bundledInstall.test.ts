import { beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from '../db/database';
import { installBundledContent } from './bundledInstall';
import { importVisualBank } from './visualBank';
import questions from '../data/visual-questions.json';

const pdf = () => Promise.resolve({ blob: new Blob(['%PDF'], { type: 'application/pdf' }), pageCount: 116 });
const image = () => Promise.resolve(new Blob(['image'], { type: 'image/png' }));
const installQuestions = () => importVisualBank(db, questions, image);

beforeEach(async () => {
  await Promise.all([db.installations.clear(), db.documents.clear(), db.questions.clear(), db.attempts.clear(), db.reviewItems.clear(), db.activeStudy.clear()]);
});

describe('instalação do material incluído', () => {
  it('cria o material e vincula as 292 questões sem importação manual', async () => {
    await installBundledContent(db, pdf, installQuestions);
    const doc = await db.documents.get('visual-bank');
    expect(doc).toMatchObject({ name: 'Avaliacao_Pratica_Anatomia_Humana.pdf', pageCount: 116 });
    expect(doc?.fileBlob.type).toBe('application/pdf');
    const all = await db.questions.toArray();
    expect(all).toHaveLength(292);
    expect(all.every(q => q.documentId === doc?.id && q.sourcePage > 0)).toBe(true);
  });

  it('preserva edições, favoritos e tentativas anteriores; não recria exclusões após instalação', async () => {
    await importVisualBank(db, [questions[0]], image);
    const id = `visual-bank:${questions[0].id}`;
    await db.questions.update(id, { prompt: 'Editada', favorite: true, sourcePage: 0 });
    await db.attempts.add({ id: 'a', questionId: id, documentId: 'visual-bank', sessionId: 's', selectedOptionIndex: 0, correctOptionIndex: 1, isCorrect: false, answeredAt: '2025-01-01', mode: 'study' });
    await installBundledContent(db, pdf, installQuestions);
    expect(await db.questions.get(id)).toMatchObject({ prompt: 'Editada', favorite: true, sourcePage: 10 });
    expect(await db.attempts.get('a')).toBeDefined();
    await db.questions.delete(id);
    await db.documents.delete('visual-bank');
    const loadAgain = vi.fn(pdf);
    await installBundledContent(db, loadAgain, installQuestions);
    expect(loadAgain).not.toHaveBeenCalled();
    expect(await db.questions.get(id)).toBeUndefined();
    expect(await db.documents.get('visual-bank')).toBeUndefined();
  });

  it('permite nova tentativa após falha sem marcar instalação como concluída', async () => {
    await expect(installBundledContent(db, pdf, async () => { throw new Error('falha de imagem'); })).rejects.toThrow();
    expect(await db.installations.count()).toBe(0);
    await installBundledContent(db, pdf, installQuestions);
    expect(await db.questions.count()).toBe(292);
    expect(await db.documents.count()).toBe(1);
  });
});
