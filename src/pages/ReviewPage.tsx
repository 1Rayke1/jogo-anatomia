import { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import type { QuestionRecord, ReviewItemRecord } from '../types';
import type { StudyLaunchConfig } from '../App';
import { IconCheck, IconPlay, IconTrash } from '../components/Icons';

interface Props {
  onStartStudy: (config: StudyLaunchConfig) => void;
  onEditQuestion: (questionId: string) => void;
}

interface ReviewRow {
  review: ReviewItemRecord;
  question: QuestionRecord;
  docName: string;
}

function Thumb({ question }: { question: QuestionRecord }) {
  const [url, setUrl] = useState<string | null>(null);
  const [imageError, setImageError] = useState(false);
  useEffect(() => {
    if (!question.imageCrop) return;
    const u = URL.createObjectURL(question.imageCrop);
    const t = window.setTimeout(() => setUrl(u), 0);
    return () => { window.clearTimeout(t); URL.revokeObjectURL(u); setUrl(null); };
  }, [question.imageCrop]);
  const src = question.imageCrop ? url : null;
  return (
    <div className="review-thumb">
      {src && !imageError ? (
        <div className="q-image-inner">
          <img src={src} alt="Imagem da questão" loading="lazy" onError={() => setImageError(true)} />
          {question.marker && <div className={`q-marker ${question.validationStatus === 'provisional' ? 'q-marker-red' : ''}`} style={{ left: `${question.marker.x * 100}%`, top: `${question.marker.y * 100}%` }} aria-hidden="true"><span className="q-marker-dot" /></div>}
        </div>
      ) : <span>Imagem não disponível</span>}
    </div>
  );
}

export function ReviewPage({ onStartStudy, onEditQuestion }: Props) {
  const data = useLiveQuery(async () => {
    const [items, questions, docs] = await Promise.all([
      db.reviewItems.toArray(),
      db.questions.toArray(),
      db.documents.toArray(),
    ]);
    const qMap = new Map(questions.map((q) => [q.id, q]));
    const dMap = new Map(docs.map((d) => [d.id, d.name]));
    const rows: ReviewRow[] = items
      .filter((i) => i.active)
      .map((i) => {
        const q = qMap.get(i.questionId);
        if (!q) return null;
        return { review: i, question: q, docName: dMap.get(q.documentId) ?? (q.documentId === 'visual-bank' ? 'Banco local' : 'Documento removido') };
      })
      .filter(Boolean) as ReviewRow[];
    rows.sort((a, b) => (b.review.lastWrongAt || '').localeCompare(a.review.lastWrongAt || ''));
    return rows;
  }, []);

  const rows = data ?? [];
  const loading = data === undefined;
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });
  };

  const removeFromReview = async (questionId: string) => {
    try {
      const item = await db.reviewItems.where('questionId').equals(questionId).first();
      if (item) await db.reviewItems.update(item.id, { active: false });
    } catch (e) { console.error(e); }
  };

  const tryAgain = (questionId: string) => {
    onStartStudy({ questionIds: [questionId], mode: 'review', title: 'Tentar novamente' });
  };

  const studyAllErrors = () => {
    if (rows.length === 0) return;
    onStartStudy({ questionIds: rows.map((r) => r.question.id), mode: 'review', title: 'Revisão de erros' });
  };

  const countLabel = useMemo(() => `${rows.length} ${rows.length === 1 ? 'questão para revisar' : 'questões para revisar'}`, [rows.length]);

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <h1 className="page-title">Revisar erros</h1>
          <p className="page-subtitle">Revise as questões que você errou e fortaleça os pontos que precisam de atenção.</p>
        </div>
        <button className="btn btn-primary" onClick={studyAllErrors} disabled={rows.length === 0}>
          <IconPlay width={18} height={18} /> Iniciar revisão
        </button>
      </header>

      {loading ? (
        <div className="empty-state"><p>Carregando revisão...</p></div>
      ) : rows.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><IconCheck width={26} height={26} /></div>
          <h3>Nenhuma questão para revisar</h3>
          <p>Quando você errar questões no modo Estudar, elas aparecerão aqui para revisão.</p>
        </div>
      ) : (
        <>
          <div className="section-header">
            <span className="section-meta">{countLabel}</span>
          </div>
          <div style={{ display: 'grid', gap: 14 }}>
            {rows.map(({ review, question, docName }) => {
              const isOpen = expanded.has(question.id);
              const correctLetter = String.fromCharCode(65 + question.correctOptionIndex);
              const correctText = question.options[question.correctOptionIndex] ?? '';
              return (
                <article key={review.id} className="card review-item">
                  <Thumb key={question.id} question={question} />
                  <div className="review-info" style={{ minWidth: 0 }}>
                    <h3>{question.prompt}</h3>
                    {question.validationStatus === 'provisional' && <p>Questão provisória — revisão pendente.</p>}
                    <p>{docName}{question.sourcePage > 0 ? ` • Página ${question.sourcePage}` : ''}{question.theme ? ` • ${question.theme}` : ''}</p>
                    {isOpen && (
                      <div style={{ marginTop: 12, display: 'grid', gap: 10 }}>
                        <ol className="review-options" aria-label="Alternativas">
                          {question.options.map((option, index) => <li key={index}>{String.fromCharCode(65 + index)}) {option}</li>)}
                        </ol>
                        <div className="feedback feedback-success" style={{ margin: 0 }}>
                          <div>
                            <strong>Resposta correta: {correctLetter}) {correctText}</strong>
                            {question.explanation ? <p style={{ marginTop: 6, color: 'inherit', whiteSpace: 'pre-wrap' }}>{question.explanation}</p> : <p style={{ marginTop: 6, color: 'inherit' }}>Sem explicação cadastrada.</p>}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => onEditQuestion(question.id)}>Editar questão</button>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="review-actions">
                    <button className="btn btn-ghost btn-sm" onClick={() => toggleExpand(question.id)}>{isOpen ? 'Ocultar' : 'Ver resposta'}</button>
                    <button className="btn btn-secondary btn-sm" onClick={() => tryAgain(question.id)}><IconPlay width={16} height={16} /> Tentar novamente</button>
                    <button className="btn btn-danger btn-sm" onClick={() => removeFromReview(question.id)}><IconTrash width={16} height={16} /> Remover</button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
