import bank from '../data/visual-questions.json';
import pdfUrl from '../../Avaliacao_Pratica_Anatomia_Humana.pdf?url';
import { getPdfPageCount } from './pdf';
import { computeSha256 } from './hash';
import { installBundledContent } from './bundledInstall';
import { db } from '../db/database';
import { importVisualBank } from './visualBank';

const images = import.meta.glob('../data/images/**/*.{png,jpg,jpeg,webp}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export function loadBundledVisualBank() {
  return importVisualBank(db, bank, async (path) => {
    const url = images[`../data/${path}`];
    if (!url) throw new Error(`Imagem não encontrada no repositório: ${path}`);
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Não foi possível carregar a imagem: ${path}`);
    return response.blob();
  });
}

export function initializeBundledContent() {
  return installBundledContent(db, async () => {
    const response = await fetch(pdfUrl);
    if (!response.ok) throw new Error('Não foi possível carregar o PDF base.');
    const blob = await response.blob();
    const [pageCount, hash] = await Promise.all([getPdfPageCount(blob), computeSha256(blob)]);
    return { blob, pageCount, hash };
  }, loadBundledVisualBank);
}
