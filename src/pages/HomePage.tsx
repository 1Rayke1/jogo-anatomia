import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { useDocuments } from '../hooks/useDocuments';
import type { DocumentRecord } from '../types';
import { DocumentCard } from '../components/DocumentCard';
import { ImportModal } from '../components/ImportModal';
import { IconLibrary, IconQuestions, IconReview, IconStudy, IconUpload } from '../components/Icons';

interface Props {
  onOpenDocument: (id: string) => void;
  onNavigate: (view: 'materials' | 'questions' | 'study' | 'simulados' | 'review') => void;
  onDeleteRequest: (doc: DocumentRecord) => void;
}

export function HomePage({ onOpenDocument, onNavigate, onDeleteRequest }: Props) {
  const { documents, isLoading } = useDocuments();
  const [importOpen, setImportOpen] = useState(false);

  const stats = useLiveQuery(async () => {
    const [questionsCount, attempts, studiedDocs] = await Promise.all([
      db.questions.count(),
      db.attempts.toArray(),
      db.attempts.orderBy('documentId').uniqueKeys(),
    ]);
    const answered = attempts.length;
    const correct = attempts.filter((a) => a.isCorrect).length;
    const errors = answered - correct;
    const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0;
    return {
      questionsCount,
      answered,
      correct,
      errors,
      accuracy,
      materialsStudied: studiedDocs.length,
    };
  }, []);

  const recent = documents.slice(0, 3);
  const sessions = useLiveQuery(() => db.studySessions.orderBy('endedAt').reverse().limit(10).toArray(), []);

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <p className="hero-eyebrow">Anatomia Visual</p>
          <h1 className="page-title">Bem-vindo ao seu espaço de estudo</h1>
          <p className="page-subtitle">Aprenda reconhecendo. Memorize praticando.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setImportOpen(true)}>
          <IconUpload width={18} height={18} />
          Importar material
        </button>
      </header>

      <section className="section">
        <div className="card hero-card">
          <div>
            <p className="hero-eyebrow">Comece a estudar</p>
            <h2 className="hero-title">Transforme seus PDFs em treinamento interativo</h2>
            <p className="hero-desc">
              Importe seus slides ou PDFs, crie questões visuais a partir das imagens anatômicas e pratique com correção imediata.
            </p>
            <div className="hero-actions">
              <button className="btn btn-primary" onClick={() => setImportOpen(true)}>
                <IconUpload width={18} height={18} />
                Importar PDF
              </button>
              <button className="btn btn-secondary" onClick={() => onNavigate('questions')}>
                <IconQuestions width={18} height={18} />
                Banco de questões
              </button>
            </div>
          </div>
          <div className="hero-stats" aria-label="Resumo do estudo">
            <div className="stat">
              <div className="stat-value">{isLoading ? '—' : documents.length}</div>
              <div className="stat-label">{documents.length === 1 ? 'Material' : 'Materiais'}</div>
            </div>
            <div className="stat">
              <div className="stat-value">{stats ? stats.questionsCount : '—'}</div>
              <div className="stat-label">{stats?.questionsCount === 1 ? 'Questão' : 'Questões'}</div>
            </div>
            <div className="stat">
              <div className="stat-value">{stats ? `${stats.accuracy}%` : '—'}</div>
              <div className="stat-label">Acerto geral</div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <h2 className="section-title">Seu progresso</h2>
        </div>
        <div className="stats-grid">
          <div className="card stat-card">
            <span className="stat-card-label">Questões cadastradas</span>
            <strong className="stat-card-value">{stats?.questionsCount ?? '—'}</strong>
          </div>
          <div className="card stat-card">
            <span className="stat-card-label">Respostas registradas</span>
            <strong className="stat-card-value">{stats?.answered ?? '—'}</strong>
          </div>
          <div className="card stat-card">
            <span className="stat-card-label">Acertos</span>
            <strong className="stat-card-value stat-good">{stats?.correct ?? '—'}</strong>
          </div>
          <div className="card stat-card">
            <span className="stat-card-label">Erros</span>
            <strong className="stat-card-value stat-bad">{stats?.errors ?? '—'}</strong>
          </div>
          <div className="card stat-card">
            <span className="stat-card-label">Percentual de acertos</span>
            <strong className="stat-card-value">{stats ? `${stats.accuracy}%` : '—'}</strong>
          </div>
          <div className="card stat-card">
            <span className="stat-card-label">Materiais estudados</span>
            <strong className="stat-card-value">{stats?.materialsStudied ?? '—'}</strong>
          </div>
        </div>
      </section>

      <section className="section" aria-label="Histórico de sessões">
        <div className="section-header"><h2 className="section-title">Histórico recente</h2></div>
        {sessions === undefined ? <p>Carregando histórico...</p> : sessions.length === 0 ? <p className="field-hint">Suas sessões concluídas aparecerão aqui.</p> : <div className="card" style={{ padding: 16 }}>
          {sessions.map(session => <p key={session.id}>{new Date(session.endedAt || session.startedAt).toLocaleString('pt-BR')} · {session.mode === 'review' ? 'Revisão' : 'Estudo'} · {session.correct}/{session.total} acertos</p>)}
        </div>}
      </section>
      <section className="section">
        <div className="section-header">
          <h2 className="section-title">Meus materiais</h2>
          {documents.length > 0 && (
            <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('materials')}>Ver todos</button>
          )}
        </div>

        {isLoading ? (
          <div className="empty-state"><p>Carregando materiais...</p></div>
        ) : recent.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><IconLibrary width={26} height={26} /></div>
            <h3>Nenhum material importado</h3>
            <p>Importe seu primeiro PDF para começar a montar sua biblioteca de Anatomia.</p>
            <button className="btn btn-primary" onClick={() => setImportOpen(true)}>
              <IconUpload width={18} height={18} />
              Importar primeiro PDF
            </button>
          </div>
        ) : (
          <div className="doc-grid">
            {recent.map((doc) => (
              <DocumentCard
                key={doc.id}
                doc={doc}
                onOpen={onOpenDocument}
                onDelete={onDeleteRequest}
              />
            ))}
          </div>
        )}
      </section>

      <section className="section">
        <div className="section-header">
          <h2 className="section-title">Atalhos</h2>
        </div>
        <div className="quick-grid">
          <button className="card quick-card" onClick={() => onNavigate('materials')}>
            <div className="quick-top">
              <div className="quick-icon"><IconLibrary width={22} height={22} /></div>
            </div>
            <div>
              <div className="quick-title">Meus materiais</div>
              <div className="quick-desc">Acesse e organize seus PDFs importados.</div>
            </div>
          </button>
          <button className="card quick-card" onClick={() => onNavigate('questions')}>
            <div className="quick-top">
              <div className="quick-icon"><IconQuestions width={22} height={22} /></div>
            </div>
            <div>
              <div className="quick-title">Banco de questões</div>
              <div className="quick-desc">Crie, edite e gerencie questões visuais.</div>
            </div>
          </button>
          <button className="card quick-card" onClick={() => onNavigate('study')}>
            <div className="quick-top">
              <div className="quick-icon"><IconStudy width={22} height={22} /></div>
            </div>
            <div>
              <div className="quick-title">Estudar</div>
              <div className="quick-desc">Pratique com questões e correção imediata.</div>
            </div>
          </button>
          <button className="card quick-card" onClick={() => onNavigate('review')}>
            <div className="quick-top">
              <div className="quick-icon"><IconReview width={22} height={22} /></div>
            </div>
            <div>
              <div className="quick-title">Revisar erros</div>
              <div className="quick-desc">Revise questões que precisam de atenção.</div>
            </div>
          </button>
        </div>
      </section>

      <ImportModal open={importOpen} onClose={() => setImportOpen(false)} onImported={() => {}} />
    </div>
  );
}
