import { useState } from 'react';
import { db } from './db/database';
import type { AppView, DocumentRecord } from './types';
import { ConfirmDialog } from './components/ConfirmDialog';
import {
  IconExam,
  IconHome,
  IconLibrary,
  IconQuestions,
  IconReview,
  IconStudy,
  LogoMark,
} from './components/Icons';
import { HomePage } from './pages/HomePage';
import { MaterialsPage } from './pages/MaterialsPage';
import { PdfViewerPage } from './pages/PdfViewerPage';
import { PlaceholderPage } from './pages/PlaceholderPage';
import { QuestionsPage } from './pages/QuestionsPage';
import { StudyPage } from './pages/StudyPage';
import { ReviewPage } from './pages/ReviewPage';
import { beginActiveStudy } from './lib/activeStudy';

interface NavItem {
  id: AppView;
  label: string;
  icon: typeof IconHome;
  inDevelopment?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Início', icon: IconHome },
  { id: 'materials', label: 'Materiais', icon: IconLibrary },
  { id: 'questions', label: 'Questões', icon: IconQuestions },
  { id: 'study', label: 'Estudar', icon: IconStudy },
  { id: 'review', label: 'Revisão', icon: IconReview },
];

export interface StudyLaunchConfig {
  questionIds: string[];
  mode: 'study' | 'review';
  title?: string;
  shuffle?: boolean;
}

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [viewerDocId, setViewerDocId] = useState<string | null>(null);
  const [viewerInitialPage, setViewerInitialPage] = useState<number>(1);
  const [deleteTarget, setDeleteTarget] = useState<DocumentRecord | null>(null);
  const [deleteQuestionCount, setDeleteQuestionCount] = useState<number>(0);
  const [deleting, setDeleting] = useState(false);
  const [pendingStudy, setPendingStudy] = useState<{ config: StudyLaunchConfig; existingId: string } | null>(null);
  const [startingStudy, setStartingStudy] = useState(false);
  const [studyError, setStudyError] = useState('');
  const [editQuestionId, setEditQuestionId] = useState<string | null>(null);
  const [recropQuestionId, setRecropQuestionId] = useState<string | null>(null);

  const navigate = (next: AppView) => {
    setView(next);
    if (next !== 'viewer') setViewerDocId(null);
    if (next !== 'questions') setEditQuestionId(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openDocument = (id: string, page = 1) => {
    setViewerDocId(id);
    setViewerInitialPage(page);
    setView('viewer');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const requestDeleteDocument = async (doc: DocumentRecord) => {
    try {
      const count = await db.questions.where('documentId').equals(doc.id).count();
      setDeleteQuestionCount(count);
    } catch {
      setDeleteQuestionCount(0);
    }
    setDeleteTarget(doc);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await db.transaction('rw', [db.documents, db.studyProgress, db.questions, db.attempts, db.reviewItems, db.studySessions], async () => {
        await db.documents.delete(deleteTarget.id);
        await db.studyProgress.where('documentId').equals(deleteTarget.id).delete();
        await db.questions.where('documentId').equals(deleteTarget.id).delete();
        await db.attempts.where('documentId').equals(deleteTarget.id).delete();
        await db.reviewItems.where('documentId').equals(deleteTarget.id).delete();
      });
      if (viewerDocId === deleteTarget.id) {
        setViewerDocId(null);
        setView('materials');
      }
      setDeleteTarget(null);
      setDeleteQuestionCount(0);
    } catch (err) {
      console.error(err);
      alert('Não foi possível excluir o material. Tente novamente.');
    } finally {
      setDeleting(false);
    }
  };

  const applyStartStudy = async (config: StudyLaunchConfig, existingId?: string) => {
    setStartingStudy(true);
    setStudyError('');
    try {
      await beginActiveStudy(db, config, existingId);
      setPendingStudy(null);
      setView('study');
      window.scrollTo({ top: 0, behavior: 'auto' });
    } catch (error) {
      setPendingStudy(null);
      setStudyError(error instanceof Error ? error.message : 'Não foi possível iniciar a sessão.');
    } finally { setStartingStudy(false); }
  };

  const startStudy = async (config: StudyLaunchConfig) => {
    if (startingStudy) return;
    try {
      const existing = await db.activeStudy.get('current');
      if (existing) setPendingStudy({ config, existingId: existing.sessionId });
      else await applyStartStudy(config);
    } catch (error) { setStudyError(error instanceof Error ? error.message : 'Não foi possível verificar a sessão.'); }
  };

  const openQuestionEditor = (questionId: string) => {
    setEditQuestionId(questionId);
    setView('questions');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openRecropForQuestion = (questionId: string, documentId: string) => {
    setRecropQuestionId(questionId);
    setViewerDocId(documentId);
    setView('viewer');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const activeNav = view === 'viewer' ? 'materials' : view;

  const deleteDescription = deleteTarget
    ? deleteQuestionCount > 0
      ? `O PDF "${deleteTarget.name}" será removido da biblioteca local deste dispositivo. Também existem ${deleteQuestionCount} ${deleteQuestionCount === 1 ? 'questão vinculada' : 'questões vinculadas'} a este material, incluindo imagens/recortes e histórico associado a elas, que serão excluídos. Essa ação não pode ser desfeita.`
      : `O PDF "${deleteTarget.name}" será removido da biblioteca local deste dispositivo. Essa ação não pode ser desfeita.`
    : '';

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Navegação principal">
        <div className="brand">
          <div className="brand-mark">
            <LogoMark />
          </div>
          <div>
            <div className="brand-name">ANATOMIA VISUAL</div>
            <div className="brand-sub">Aprenda reconhecendo. Memorize praticando.</div>
          </div>
        </div>

        <nav>
          <ul className="nav-list">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeNav === item.id;
              return (
                <li key={item.id}>
                  <button
                    className={`nav-item ${active ? 'active' : ''}`}
                    onClick={() => navigate(item.id)}
                    aria-current={active ? 'page' : undefined}
                  >
                    <Icon className="nav-icon" />
                    <span className="nav-label">{item.label}</span>
                    {item.inDevelopment && <span className="nav-badge">Em breve</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      <main className="main-content">
        {studyError && <div className="page-container" role="alert">{studyError} <button className="btn btn-ghost" onClick={() => setStudyError('')}>Fechar</button></div>}
        {view === 'home' && (
          <HomePage
            onOpenDocument={openDocument}
            onNavigate={(v) => navigate(v)}
            onDeleteRequest={requestDeleteDocument}
          />
        )}
        {view === 'materials' && (
          <MaterialsPage
            onOpenDocument={openDocument}
            onDeleteRequest={requestDeleteDocument}
          />
        )}
        {view === 'questions' && (
          <QuestionsPage
            onStartStudy={startStudy}
            onOpenDocument={openDocument}
            editQuestionId={editQuestionId}
            onEditConsumed={() => setEditQuestionId(null)}
            onRecropQuestion={openRecropForQuestion}
          />
        )}
        <div hidden={view !== 'study'}>
          <StudyPage
            onNavigateHome={() => navigate('home')}
            onNavigateReview={() => navigate('review')}
            onStartStudy={startStudy}
          />
        </div>
        {view === 'simulados' && (
          <PlaceholderPage
            title="Simulados"
            description="Em breve você poderá montar simulados por material, tema e quantidade de questões para testar seus conhecimentos em modo prova."
            icon={<IconExam width={32} height={32} />}
          />
        )}
        {view === 'review' && (
          <ReviewPage
            onStartStudy={startStudy}
            onEditQuestion={openQuestionEditor}
          />
        )}
        {view === 'viewer' && viewerDocId && (
          <PdfViewerPage
            documentId={viewerDocId}
            initialPage={viewerInitialPage}
            onBack={() => { setRecropQuestionId(null); navigate('materials'); }}
            onQuestionSaved={() => { setRecropQuestionId(null); navigate('questions'); }}
            recropQuestionId={recropQuestionId}
            onRecropDone={() => { setRecropQuestionId(null); navigate('questions'); }}
          />
        )}
      </main>

      <nav className="bottom-nav" aria-label="Navegação principal">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeNav === item.id;
          return (
            <button
              key={item.id}
              className={`bottom-nav-item ${active ? 'active' : ''}`}
              onClick={() => navigate(item.id)}
              aria-current={active ? 'page' : undefined}
              aria-label={item.label}
            >
              <Icon className="nav-icon" />
              <span>{item.label}</span>
              {item.inDevelopment && !active && <span className="bottom-nav-dot" aria-hidden="true" />}
            </button>
          );
        })}
      </nav>

      <ConfirmDialog
        open={!!pendingStudy}
        title="Substituir sessão em andamento?"
        description="Existe uma sessão ainda não concluída. Substituí-la descarta sua posição e seleções não confirmadas; as respostas já registradas permanecem no histórico. Cancele para retomar a sessão atual em Estudar."
        confirmLabel="Substituir sessão"
        cancelLabel="Continuar sessão atual"
        tone="danger"
        busy={startingStudy}
        onConfirm={() => { if (pendingStudy) void applyStartStudy(pendingStudy.config, pendingStudy.existingId); }}
        onClose={() => { if (!startingStudy) { setPendingStudy(null); navigate('study'); } }}
      />
      <ConfirmDialog
        open={!!deleteTarget}
        title={deleteQuestionCount > 0 ? 'Excluir material e questões vinculadas?' : 'Excluir material?'}
        description={deleteDescription}
        confirmLabel={deleteQuestionCount > 0 ? 'Excluir tudo' : 'Excluir'}
        tone="danger"
        busy={deleting}
        onConfirm={handleDelete}
        onClose={() => { if (!deleting) { setDeleteTarget(null); setDeleteQuestionCount(0); } }}
      />
    </div>
  );
}
