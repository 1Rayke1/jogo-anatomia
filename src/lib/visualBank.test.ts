import { beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from '../db/database';
import { importVisualBank, parseVisualBank } from './visualBank';

const sample = {
  id: 'test-1', system: 'Sistema de teste', category: 'Categoria de teste', prompt: 'Pergunta de teste?',
  imagePath: 'images/test.png', marker: { x: 0.2, y: 0.8 }, options: ['A', 'B', 'C', 'D'],
  correctOptionIndex: 1, explanation: '', validationStatus: 'validated', source: 'Teste automatizado',
};
const loadImage = vi.fn(async () => new Blob(['test'], { type: 'image/png' }));
beforeEach(async () => { await db.questions.clear(); loadImage.mockClear(); });

describe('banco visual local', () => {
  it('aceita banco vazio e rejeita dados inválidos', () => {
    expect(parseVisualBank([])).toEqual([]);
    for (const patch of [
      { options: ['A'] }, { correctOptionIndex: 4 }, { marker: { x: -1, y: 0.2 } },
      { imagePath: 'https://example.com/x.png' }, { source: '' }, { validationStatus: 'unknown' },
    ]) expect(() => parseVisualBank([{ ...sample, ...patch }])).toThrow();
    expect(() => parseVisualBank([sample, sample])).toThrow();
  });
  it('importa somente validadas e preserva edições locais na repetição', async () => {
    const content = [sample, { ...sample, id: 'draft', validationStatus: 'draft' }];
    expect(await importVisualBank(db, content, loadImage)).toEqual({ imported: 1, drafts: 1, existing: 0 });
    const q = await db.questions.get('visual-bank:test-1');
    expect(q?.marker).toEqual(sample.marker);
    expect(q?.options).toEqual(sample.options);
    expect(q?.imageCrop?.type).toBe('image/png');
    await db.questions.update('visual-bank:test-1', { prompt: 'Editada', favorite: true });
    expect(await importVisualBank(db, content, loadImage)).toEqual({ imported: 0, drafts: 1, existing: 1 });
    expect((await db.questions.get('visual-bank:test-1'))?.prompt).toBe('Editada');
    expect((await db.questions.get('visual-bank:test-1'))?.favorite).toBe(true);
    expect(loadImage).toHaveBeenCalledTimes(1);
  });
  it('não importa parcialmente se uma imagem estiver indisponível', async () => {
    const loader = vi.fn().mockResolvedValueOnce(new Blob(['x'], { type: 'image/png' })).mockRejectedValueOnce(new Error('imagem ausente'));
    await expect(importVisualBank(db, [sample, { ...sample, id: 'test-2' }], loader)).rejects.toThrow('imagem ausente');
    expect(await db.questions.count()).toBe(0);
  });
});

it('importa provisórias sem duplicar marcadores ou sobrescrever dados locais', async () => {
  const content = [
    { ...sample, id: 'embedded', validationStatus: 'provisional', markerEmbedded: true, marker: null },
    { ...sample, id: 'overlay', validationStatus: 'provisional' },
    { ...sample, id: 'waiting', validationStatus: 'draft' },
  ];
  expect(await importVisualBank(db, content, loadImage)).toEqual({ imported: 2, drafts: 1, existing: 0 });
  expect(await db.questions.get('visual-bank:embedded')).toMatchObject({ marker: null, markerEmbedded: true, validationStatus: 'provisional' });
  expect(await db.questions.get('visual-bank:overlay')).toMatchObject({ marker: sample.marker, validationStatus: 'provisional' });
  expect(() => parseVisualBank([{ ...content[0], marker: sample.marker }])).toThrow();
  await db.questions.update('visual-bank:embedded', { favorite: true, prompt: 'Editada localmente' });
  expect(await importVisualBank(db, content, loadImage)).toEqual({ imported: 0, drafts: 1, existing: 2 });
  expect(await db.questions.get('visual-bank:embedded')).toMatchObject({ favorite: true, prompt: 'Editada localmente' });
});
