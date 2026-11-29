import review from '../data/visual-review.json';

/** Referências ao conteúdo original, não atestam edições locais do usuário. */
export function getVisualReview(id: string) {
  if (!id.startsWith('visual-bank:')) return undefined;
  return (review as Record<string, { page: number; visual: string; semVinculoDireto: boolean; resultadoOriginal: string; observacao: string; validacaoEspecializada: string }>)[id.slice('visual-bank:'.length)];
}
