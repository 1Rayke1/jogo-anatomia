import type { AnatomiaDB } from '../db/database';
import type { MarkerPoint, QuestionRecord } from '../types';
import { getVisualReview } from './visualReview';

/** Contrato para conteúdo revisado incluído no repositório; coordenadas relativas à imagem. */
export interface VisualBankQuestion {
  id: string;
  system: string;
  category: string;
  prompt: string;
  imagePath: string;
  marker: MarkerPoint | null;
  markerEmbedded?: boolean;
  options: [string, string, string, string];
  correctOptionIndex: number;
  explanation: string;
  validationStatus: 'validated' | 'provisional' | 'draft';
  source: string;
}

function nonempty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function parseVisualBank(input: unknown): VisualBankQuestion[] {
  if (!Array.isArray(input)) throw new Error('O banco visual deve ser uma lista de questões.');
  const ids = new Set<string>();
  return input.map((value: unknown, index) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(`Questão ${index + 1}: formato inválido.`);
    const q = value as Record<string, unknown>;
    const marker = q.marker as Record<string, unknown> | null;
    const validMarker = marker && typeof marker === 'object' && !Array.isArray(marker) &&
      typeof marker.x === 'number' && Number.isFinite(marker.x) && marker.x >= 0 && marker.x <= 1 &&
      typeof marker.y === 'number' && Number.isFinite(marker.y) && marker.y >= 0 && marker.y <= 1;
    const markerOK = q.markerEmbedded === true ? q.marker === null : (q.markerEmbedded === undefined || q.markerEmbedded === false) && validMarker;
    if (!nonempty(q.id) || !/^[a-zA-Z0-9_-]+$/.test(q.id) || ids.has(q.id) ||
        !nonempty(q.system) || !nonempty(q.category) || !nonempty(q.prompt) ||
        !nonempty(q.imagePath) || !/^images\/(?:[\w-]+\/)*[\w.-]+\.(png|jpg|jpeg|webp)$/i.test(q.imagePath) ||
        !Array.isArray(q.options) || q.options.length !== 4 || !q.options.every(nonempty) ||
        !Number.isInteger(q.correctOptionIndex) || (q.correctOptionIndex as number) < 0 || (q.correctOptionIndex as number) > 3 ||
        typeof q.explanation !== 'string' || !nonempty(q.source) || !markerOK ||
        (q.validationStatus !== 'validated' && q.validationStatus !== 'provisional' && q.validationStatus !== 'draft')) {
      throw new Error(`Questão ${index + 1}: campos inválidos ou ID duplicado.`);
    }
    ids.add(q.id);
    return q as unknown as VisualBankQuestion;
  });
}

/** Importação aditiva: IDs existentes, inclusive edições e histórico local, nunca são sobrescritos. */
export async function importVisualBank(database: AnatomiaDB, input: unknown, loadImage: (path: string) => Promise<Blob>) {
  const questions = parseVisualBank(input);
  const validated = questions.filter(q => q.validationStatus === 'validated' || q.validationStatus === 'provisional');
  const records: QuestionRecord[] = [];
  for (const q of validated) {
    const id = `visual-bank:${q.id}`;
    if (await database.questions.get(id)) continue;
    const blob = await loadImage(q.imagePath);
    if (!blob.size || !blob.type.startsWith('image/')) throw new Error(`Imagem inválida: ${q.imagePath}`);
    const now = new Date().toISOString();
    records.push({ id, documentId: 'visual-bank', sourcePage: getVisualReview(id)?.page ?? Number(q.source.match(/página PDF\s+(\d+)/i)?.[1] ?? 0), imageCrop: blob, prompt: q.prompt,
      options: [...q.options], correctOptionIndex: q.correctOptionIndex, explanation: q.explanation,
      system: q.system, theme: q.category, source: q.source, marker: q.marker,
      tags: [q.system, q.category], favorite: false, createdAt: now, updatedAt: now,
      validationStatus: q.validationStatus, markerEmbedded: q.markerEmbedded === true, imagePath: q.imagePath });
  }
  let imported = 0;
  await database.transaction('rw', database.questions, async () => {
    for (const record of records) {
      if (!(await database.questions.get(record.id))) { await database.questions.add(record); imported++; }
    }
  });
  return { imported, drafts: questions.length - validated.length, existing: validated.length - imported };
}
