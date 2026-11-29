import { useEffect, useMemo, useRef, useState } from 'react';
import { db } from '../db/database';
import { useQuestions } from '../hooks/useQuestions';
import { useDocuments } from '../hooks/useDocuments';
import type { QuestionRecord } from '../types';
import type { StudyLaunchConfig } from '../App';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { QuestionEditor } from '../components/QuestionEditor';
import { IconPlay, IconPlus, IconSearch, IconShuffle, IconStar, IconTrash } from '../components/Icons';
import { formatDate } from '../lib/format';
import { getVisualReview } from '../lib/visualReview';
import { loadBundledVisualBank } from '../lib/bundledBank';

interface Props {
  onStartStudy: (config: StudyLaunchConfig) => void;
  onOpenDocument: (id: string) => void;
  editQuestionId?: string | null;
  onEditConsumed?: () => void;
  onRecropQuestion?: (questionId: string, documentId: string) => void;
}

function QuestionThumb({ question }: { question: QuestionRecord }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!question.imageCrop) return;
    const u = URL.createObjectURL(question.imageCrop);
    const t = window.setTimeout(() => setUrl(u), 0);
    return () => { window.clearTimeout(t); URL.revokeObjectURL(u); setUrl(null); };
  }, [question.imageCrop]);
  const src = question.imageCrop ? url : null;
  return (
    <div className="q-card-thumb">
      {src ? (
        <div className="q-image-inner">
          <img src={src} alt="" loading="lazy" />
          {question.marker && (
            <div className={`q-marker ${question.validationStatus === 'provisional' ? 'q-marker-red' : ''}`} style={{ left: `${question.marker.x * 100}%`, top: `${question.marker.y * 100}%` }} aria-hidden="true">
              <span className="q-marker-dot" />
            </div>
          )}
        </div>
      ) : (
        <div className="empty-state" style={{ height: '100%', border: 0, borderRadius: 0, padding: 16 }}><p>Sem imagem</p></div>
      )}
    </div>
  );
}

function uniqueSorted(values: (string | undefined | null)[]): string[] {
  const set = new Set<string>();
  for (const v of values) {
    const t = (v || '').trim();
    if (t) set.add(t);
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

export function QuestionsPage({ onStartStudy, onOpenDocument, editQuestionId, onEditConsumed, onRecropQuestion }: Props) {
  const { questions, isLoading } = useQuestions();
  const { documents } = useDocuments();
  const [query, setQuery] = useState('');
  const [docFilter, setDocFilter] = useState<string>('all');
  const [disciplineFilter, setDisciplineFilter] = useState<string>('all');
  const [systemFilter, setSystemFilter] = useState<string>('all');
  const [themeFilter, setThemeFilter] = useState<string>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<QuestionRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<QuestionRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [bankMessage, setBankMessage] = useState('');
  const [loadingBank, setLoadingBank] = useState(false);

  const importBank = async () => {
    setLoadingBank(true);
    try {
      const result = await loadBundledVisualBank();
      setBankMessage(result.imported ? `${result.imported} questão(ões) importada(s).` : `Nenhuma questão nova disponível no banco local. ${result.drafts} rascunho(s) ignorado(s); ${result.existing} já existente(s).`);
    } catch (error) {
      setBankMessage(error instanceof Error ? error.message : 'Não foi possível carregar o banco local.');
    } finally { setLoadingBank(false); }
  };

  const docMap = useMemo(() => new Map(documents.map((d) => [d.id, d])), [documents]);
  const disciplines = useMemo(() => uniqueSorted(questions.map((q) => q.discipline)), [questions]);
  const systems = useMemo(() => uniqueSorted(questions.map((q) => q.system)), [questions]);
  const themes = useMemo(() => uniqueSorted(questions.map((q) => q.theme)), [questions]);

  const consumedEditRef = useRef<string | null>(null);
  useEffect(() => {
    if (!editQuestionId) return;
    if (consumedEditRef.current === editQuestionId) return;
    const q = questions.find((x) => x.id === editQuestionId);
    if (q) {
      consumedEditRef.current = editQuestionId;
      window.setTimeout(() => {
        setEditing(q);
        onEditConsumed?.();
      }, 0);
    }
  }, [editQuestionId, questions, onEditConsumed]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return questions.filter((item) => {
      if (docFilter !== 'all' && item.documentId !== docFilter) return false;
      if (disciplineFilter !== 'all' && (item.discipline || '').trim() !== disciplineFilter) return false;
      if (systemFilter !== 'all' && (item.system || '').trim() !== systemFilter) return false;
      if (themeFilter !== 'all' && (item.theme || '').trim() !== themeFilter) return false;
      if (favoritesOnly && !item.favorite) return false;
      if (!q) return true;
      const docName = docMap.get(item.documentId)?.name || '';
      return (
        item.prompt.toLowerCase().includes(q) ||
        docName.toLowerCase().includes(q) ||
        (item.discipline || '').toLowerCase().includes(q) ||
        (item.system || '').toLowerCase().includes(q) ||
        (item.theme || '').toLowerCase().includes(q) ||
        (item.subtheme || '').toLowerCase().includes(q) ||
        item.options.some((o) => o.toLowerCase().includes(q))
      );
    });
  }, [questions, query, docFilter, disciplineFilter, systemFilter, themeFilter, favoritesOnly, docMap]);

  const allFilteredSelected = filtered.length > 0 && filtered.every((q) => selectedIds.has(q.id));

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleSelectAllFiltered = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allFilteredSelected) filtered.forEach((q) => next.delete(q.id));
      else filtered.forEach((q) => next.add(q.id));
      return next;
    });
  };

  const toggleFavorite = async (q: QuestionRecord) => {
    try {
      await db.questions.update(q.id, { favorite: !q.favorite, updatedAt: new Date().toISOString() });
    } catch (e) { console.error(e); }
  };

  const startStudyAll = () => {
    if (filtered.length === 0) return;
    onStartStudy({ questionIds: filtered.map((q) => q.id), mode: 'study', title: 'Estudar questões', shuffle });
  };

  const startStudySelected = () => {
    const ids = filtered.filter((q) => selectedIds.has(q.id)).map((q) => q.id);
    if (ids.length === 0) return;
    onStartStudy({ questionIds: ids, mode: 'study', title: 'Estudar selecionadas', shuffle });
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await db.transaction('rw', [db.questions, db.attempts, db.reviewItems], async () => {
        await db.questions.delete(deleteTarget.id);
        await db.attempts.where('questionId').equals(deleteTarget.id).delete();
        await db.reviewItems.where('questionId').equals(deleteTarget.id).delete();
      });
      setSelectedIds((prev) => { const n = new Set(prev); n.delete(deleteTarget.id); return n; });
      setDeleteTarget(null);
    } catch (err) {
      console.error(err);
      alert('Não foi possível excluir a questão.');
    } finally {
      setDeleting(false);
    }
  };

  const selectedCountInFiltered = filtered.filter((q) => selectedIds.has(q.id)).length;

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <h1 className="page-title">Banco de questões</h1>
          <p className="page-subtitle">Questões fixas e reutilizáveis para estudo de anatomia visual.</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <button className="btn btn-secondary" onClick={importBank} disabled={loadingBank}>{loadingBank ? 'Carregando...' : 'Carregar banco local'}</button>
          <label className="btn btn-ghost btn-sm" style={{ gap: 8, cursor: 'pointer' }}>
            <input type="checkbox" checked={shuffle} onChange={(e) => setShuffle(e.target.checked)} style={{ accentColor: '#34d399' }} />
            <IconShuffle width={16} height={16} /> Embaralhar ordem
          </label>
          <button className="btn btn-secondary" onClick={startStudySelected} disabled={selectedCountInFiltered === 0}>
            <IconPlay width={18} height={18} /> Estudar selecionadas ({selectedCountInFiltered})
          </button>
          <button className="btn btn-primary" onClick={startStudyAll} disabled={filtered.length === 0}>
            <IconPlay width={18} height={18} /> Estudar {filtered.length === questions.length ? 'todas' : 'filtradas'}
          </button>
        </div>
      </header>

      {bankMessage && <p role="status" className="field-hint">{bankMessage}</p>}
      <div className="filter-row">
        <div className="search-wrap">
          <IconSearch className="search-icon" />
          <input className="input" type="search" placeholder="Buscar por enunciado, alternativa, tema..." value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Buscar questões" />
        </div>
        <select className="sort-select" value={docFilter} onChange={(e) => setDocFilter(e.target.value)} aria-label="Filtrar por documento">
          <option value="all">Todos os documentos</option>
          {questions.some(q => q.documentId === 'visual-bank') && !documents.some(d => d.id === 'visual-bank') && <option value="visual-bank">Banco local</option>}
          {documents.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <select className="sort-select" value={disciplineFilter} onChange={(e) => setDisciplineFilter(e.target.value)} aria-label="Filtrar por disciplina">
          <option value="all">Todas disciplinas/sistemas</option>
          {disciplines.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <select className="sort-select" value={systemFilter} onChange={(e) => setSystemFilter(e.target.value)} aria-label="Filtrar por sistema">
          <option value="all">Todos sistemas/regiões</option>
          {systems.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <select className="sort-select" value={themeFilter} onChange={(e) => setThemeFilter(e.target.value)} aria-label="Filtrar por tema">
          <option value="all">Todos os temas</option>
          {themes.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <label className="btn btn-ghost btn-sm" style={{ gap: 8, cursor: 'pointer', justifySelf: 'start' }}>
          <input type="checkbox" checked={favoritesOnly} onChange={(e) => setFavoritesOnly(e.target.checked)} style={{ accentColor: '#34d399' }} />
          <IconStar width={16} height={16} filled={favoritesOnly} /> Favoritas
        </label>
      </div>

      {isLoading ? (
        <div className="empty-state"><p>Carregando questões...</p></div>
      ) : questions.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><IconPlus width={26} height={26} /></div>
          <h3>Nenhuma questão cadastrada</h3>
          <p>Abra um PDF na biblioteca, selecione uma área da imagem e crie sua primeira questão anatômica. As questões ficam salvas permanentemente no seu dispositivo.</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><IconSearch width={26} height={26} /></div>
          <h3>Nenhuma questão encontrada</h3>
          <p>Ajuste os filtros ou a busca para ver suas questões.</p>
        </div>
      ) : (
        <>
          <div className="section-header" style={{ marginBottom: 16 }}>
            <span className="section-meta">{filtered.length} {filtered.length === 1 ? 'questão' : 'questões'}</span>
            <button className="btn btn-ghost btn-sm" onClick={toggleSelectAllFiltered}>
              {allFilteredSelected ? 'Desmarcar filtradas' : 'Selecionar filtradas'}
            </button>
          </div>
          <div className="q-bank-grid">
            {filtered.map((q) => {
              const docName = docMap.get(q.documentId)?.name ?? (q.documentId === 'visual-bank' ? 'Banco local' : 'Documento removido');
              const selected = selectedIds.has(q.id);
              const originalReview = getVisualReview(q.id);
              return (
                <article key={q.id} className="card q-card" style={selected ? { outline: '2px solid rgba(52,211,153,0.35)', outlineOffset: -1 } : undefined}>
                  <QuestionThumb question={q} />
                  <div className="q-card-body">
                    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleSelect(q.id)}
                        aria-label={`Selecionar questão: ${q.prompt}`}
                        style={{ marginTop: 3, width: 18, height: 18, accentColor: '#34d399' }}
                      />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <h3 className="q-card-prompt" title={q.prompt}>{q.prompt}</h3>
                      </div>
                      <button className="icon-btn" onClick={() => toggleFavorite(q)} aria-label={q.favorite ? 'Remover favorito' : 'Favoritar questão'} title={q.favorite ? 'Remover favorito' : 'Favoritar'}>
                        <IconStar width={18} height={18} filled={!!q.favorite} style={{ color: q.favorite ? '#fbbf24' : undefined }} />
                      </button>
                    </div>
                    <div className="q-card-meta">
                      <span>{docName}</span>
                      {(q.sourcePage > 0 || originalReview) && <span>• Pág. {q.sourcePage || originalReview?.page}</span>}
                      {q.validationStatus === 'provisional' && <span>• Provisória — revisão pendente</span>}
                      {q.discipline ? <span>• {q.discipline}</span> : null}
                      {q.system ? <span>• {q.system}</span> : null}
                      {q.theme ? <span>• {q.theme}</span> : null}
                      {q.subtheme ? <span>• {q.subtheme}</span> : null}
                      {q.difficulty ? <span>• {q.difficulty}</span> : null}
                      <span>• {formatDate(q.createdAt)}</span>
                    </div>
                    {originalReview && <details className="field-hint"><summary>Origem e revisão do material original</summary>
                      <p>{q.source}</p><p>{originalReview.resultadoOriginal}. {originalReview.semVinculoDireto ? 'Sem vínculo direto na página; conferir a indicação. ' : ''}Validação especializada pendente.</p><p>{originalReview.observacao}</p>
                      <p>Este registro descreve o material original e não valida alterações locais.</p></details>}
                    <div className="q-card-actions">
                      <button className="btn btn-secondary btn-sm" onClick={() => setEditing(q)}>
                        Abrir / Editar
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(q)}>
                        <IconTrash width={16} height={16} /> Excluir
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {editing && (
        <QuestionEditor
          open={!!editing}
          onClose={() => setEditing(null)}
          onSaved={() => setEditing(null)}
          documentId={editing.documentId}
          documentName={docMap.get(editing.documentId)?.name ?? 'Documento'}
          sourcePage={editing.sourcePage}
          existingQuestion={editing}
          onRequestRecrop={editing.documentId === 'visual-bank' ? undefined : () => {
            if (onRecropQuestion && editing) {
              const q = editing;
              setEditing(null);
              onRecropQuestion(q.id, q.documentId);
            } else if (editing) {
              setEditing(null);
              onOpenDocument(editing.documentId);
            }
          }}
        />
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Excluir questão?"
        description={deleteTarget ? `A questão "${deleteTarget.prompt.slice(0, 80)}${deleteTarget.prompt.length > 80 ? '...' : ''}" será removida, junto com seu histórico de tentativas e revisão. Essa ação não pode ser desfeita.` : ''}
        confirmLabel="Excluir"
        tone="danger"
        busy={deleting}
        onConfirm={handleDelete}
        onClose={() => !deleting && setDeleteTarget(null)}
      />
    </div>
  );
}
