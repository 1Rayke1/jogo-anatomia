import type { AnatomiaDB } from '../db/database';
import { getVisualReview } from './visualReview';

const installationId = 'bundled-anatomy-v1';

/** Instala uma vez; não recria conteúdo excluído pelo usuário após a instalação. */
export async function installBundledContent(
  database: AnatomiaDB,
  loadPdf: () => Promise<{ blob: Blob; pageCount: number; hash?: string }>,
  loadQuestions: () => Promise<unknown>,
) {
  if (await database.installations.get(installationId)) return;
  if (!await database.documents.get('visual-bank')) {
    const { blob, pageCount, hash } = await loadPdf();
    if (!blob.size || !Number.isInteger(pageCount) || pageCount < 1) throw new Error('PDF base indisponível ou inválido.');
    await database.transaction('rw', database.documents, async () => {
      if (!await database.documents.get('visual-bank')) {
        await database.documents.add({ id: 'visual-bank', name: 'Avaliacao_Pratica_Anatomia_Humana.pdf', fileBlob: blob,
          size: blob.size, pageCount, importedAt: new Date().toISOString(), hash, progress: 0 });
      }
    });
  }
  // A importação já é aditiva por ID e nunca substitui conteúdo ou progresso existente.
  await loadQuestions();
  await database.transaction('rw', [database.questions, database.installations], async () => {
    if (await database.installations.get(installationId)) return;
    // Versões antigas do banco gravavam página zero. Não altera páginas editadas.
    const existing = await database.questions.where('documentId').equals('visual-bank').toArray();
    for (const question of existing) {
      const page = getVisualReview(question.id)?.page;
      if (!question.sourcePage && page) await database.questions.update(question.id, { sourcePage: page });
    }
    await database.installations.add({ id: installationId });
  });
}
