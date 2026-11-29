import bank from '../data/visual-questions.json';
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
