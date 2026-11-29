import { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import type { QuestionRecord } from '../types';
import type { StudyLaunchConfig } from '../App';
import { IconCheck, IconPlay, IconReview, IconStudy } from '../components/Icons';
import { filterStudyQuestions } from '../lib/studyFilters';
import { loadBundledVisualBank } from '../lib/bundledBank';
import { confirmActiveAnswer, finishActiveStudy, moveActiveStudy, selectActiveAnswer } from '../lib/activeStudy';

type Result = Awaited<ReturnType<typeof finishActiveStudy>>;
interface Props {
  onNavigateHome: () => void;
  onNavigateReview: () => void;
  onStartStudy: (config: StudyLaunchConfig) => void;
}

function QuestionImage({ question }: { question: QuestionRecord }) {
  const [url, setUrl] = useState<string | null>(null);
  const [imageError, setImageError] = useState(false);
  useEffect(() => {
    if (!question.imageCrop) return;
    const u = URL.createObjectURL(question.imageCrop);
    const t = window.setTimeout(() => setUrl(u), 0);
    return () => { window.clearTimeout(t); URL.revokeObjectURL(u); setUrl(null); };
  }, [question.imageCrop]);
  return (
    <div className="study-image-wrap">
      {url && !imageError ? (
        <div className="q-image-inner">
          <img src={url} alt="Imagem da questão" onError={() => setImageError(true)} />
          {question.marker && <div className={`q-marker ${question.validationStatus === 'provisional' ? 'q-marker-red' : ''}`} style={{ left: `${question.marker.x * 100}%`, top: `${question.marker.y * 100}%` }} aria-hidden="true"><span className="q-marker-dot" /></div>}
        </div>
      ) : <div style={{ padding: 24, color: 'var(--text-muted)' }}>Imagem não disponível</div>}
    </div>
  );
}

export function StudyPage({ onNavigateHome, onNavigateReview, onStartStudy }: Props) {
  const allQuestions = useLiveQuery(() => db.questions.toArray(), []);
  const active = useLiveQuery(async () => (await db.activeStudy.get('current')) ?? null, []);
  const attempts = useLiveQuery(() => db.attempts.toArray(), []);
  const [onlyUnstudied, setOnlyUnstudied] = useState(false);
  const [loadingBank, setLoadingBank] = useState(false);
  const [bankMessage, setBankMessage] = useState('');
  const [systemFilter, setSystemFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const questionsById = useMemo(() => new Map((allQuestions ?? []).map(q => [q.id, q])), [allQuestions]);

  const perform = async (action: () => Promise<unknown>) => {
    if (busy) return;
    setBusy(true);
    setSaveError('');
    try { await action(); } catch (e) { setSaveError(e instanceof Error ? e.message : 'Não foi possível salvar a sessão.'); }
    finally { setBusy(false); }
  };

  if (allQuestions === undefined || active === undefined || attempts === undefined) return <div className="page-container"><p>Carregando sessão...</p></div>;

  if (!active && result) {
    const minutes = Math.floor(result.seconds / 60);
    const secs = result.seconds % 60;
    return <div className="page-container"><div className="card result-card">
      <p className="hero-eyebrow">Sessão concluída</p><div className="result-score">{result.percent}%</div>
      <p style={{ color: 'var(--text-muted)', marginBottom: 8 }}>{result.mode === 'review' ? 'Revisão de erros finalizada.' : 'Sessão de estudo finalizada.'}</p>
      <div className="result-grid">
        <div className="result-stat"><div className="result-stat-label">Respondidas</div><div className="result-stat-value">{result.total}</div></div>
        <div className="result-stat"><div className="result-stat-label">Acertos</div><div className="result-stat-value stat-good">{result.correct}</div></div>
        <div className="result-stat"><div className="result-stat-label">Erros</div><div className="result-stat-value stat-bad">{result.errors}</div></div>
        <div className="result-stat"><div className="result-stat-label">Tempo</div><div className="result-stat-value">{minutes}:{String(secs).padStart(2, '0')}</div></div>
      </div>
      <div className="result-actions">
        <button className="btn btn-primary" onClick={() => { setResult(null); onStartStudy({ questionIds: result.questionIds, mode: result.mode, title: 'Estudar novamente', shuffle: result.shuffle }); }}><IconPlay width={18} height={18} /> Estudar novamente</button>
        {result.wrongQuestionIds.length > 0 && <button className="btn btn-secondary" onClick={() => { setResult(null); onStartStudy({ questionIds: result.wrongQuestionIds, mode: 'review', title: 'Refazer erros da sessão' }); }}><IconReview width={18} height={18} /> Refazer erros ({result.wrongQuestionIds.length})</button>}
        <button className="btn btn-secondary" onClick={onNavigateReview}><IconReview width={18} height={18} /> Revisar erros</button>
        <button className="btn btn-ghost" onClick={onNavigateHome}>Voltar ao início</button>
      </div>
    </div></div>;
  }

  if (!active) {
    const systems = [...new Set(allQuestions.map(q => q.system).filter((value): value is string => !!value))].sort();
    const categories = [...new Set(allQuestions.filter(q => !systemFilter || q.system === systemFilter).map(q => q.theme).filter((value): value is string => !!value))].sort();
    const studied = new Set(attempts.map(a => a.questionId));
    const available = filterStudyQuestions(allQuestions, systemFilter, categoryFilter, onlyUnstudied, studied);
    return <div className="page-container">
      <header className="page-header"><div><h1 className="page-title">Quiz visual</h1><p className="page-subtitle">Pratique com suas questões visuais fixas e receba correção imediata.</p></div></header>
      <div className="card placeholder-page"><div className="placeholder-icon"><IconStudy width={32} height={32} /></div><h2>Pronto para estudar?</h2>
        <p>{available.length > 0 ? `Você tem ${available.length} ${available.length === 1 ? 'questão cadastrada' : 'questões cadastradas'}. Inicie uma sessão com esta seleção ou escolha questões no Banco de questões.` : allQuestions.length ? 'Nenhuma questão nesta seleção. Ajuste os filtros.' : 'Nenhuma questão disponível. Cadastre uma questão a partir de um PDF ou carregue o banco local na tela Questões.'}</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginTop: 20 }}>
          <select className="sort-select" aria-label="Sistema anatômico" value={systemFilter} onChange={e => { setSystemFilter(e.target.value); setCategoryFilter(''); }}><option value="">Todos os sistemas</option>{systems.map(s => <option key={s} value={s}>{s}</option>)}</select>
          <select className="sort-select" aria-label="Grupo ou região" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}><option value="">Todos os grupos / regiões</option>{categories.map(c => <option key={c} value={c}>{c}</option>)}</select>
        </div>
        <label style={{ display: 'block', marginTop: 16 }}><input type="checkbox" checked={onlyUnstudied} onChange={e => setOnlyUnstudied(e.target.checked)} /> Apenas não estudadas</label>
        <p className="field-hint">Gabaritos do banco local são provisórios e aguardam validação especializada.</p>
        <button className="btn btn-ghost btn-sm" disabled={loadingBank} onClick={async () => { setLoadingBank(true); setBankMessage(''); try { const r = await loadBundledVisualBank(); setBankMessage(`${r.imported} questão(ões) adicionada(s); ${r.existing} já existente(s).`); } catch (e) { setBankMessage(e instanceof Error ? e.message : 'Não foi possível carregar o banco.'); } finally { setLoadingBank(false); } }}>{loadingBank ? 'Carregando...' : 'Carregar banco local'}</button>
        {bankMessage && <p role="status">{bankMessage}</p>}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 20, flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => onStartStudy({ questionIds: available.map(q => q.id), mode: 'study', title: 'Estudar todas' })} disabled={!available.length}><IconPlay width={18} height={18} /> Estudar todas</button>
          <button className="btn btn-secondary" onClick={() => onStartStudy({ questionIds: available.map(q => q.id), mode: 'study', title: 'Estudar todas (embaralhado)', shuffle: true })} disabled={!available.length}><IconPlay width={18} height={18} /> Estudar embaralhado</button>
        </div>
      </div>
    </div>;
  }

  const currentId = active.questionIds[active.index];
  const question = questionsById.get(currentId);
  const missing = active.questionIds.filter(id => !questionsById.has(id));
  if (!question || missing.length) return <div className="page-container"><div className="empty-state"><h3>Questões não encontradas</h3><p>{missing.length} questão(ões) desta sessão não estão mais disponíveis. A sessão foi preservada; restaure as questões ou inicie outra sessão com confirmação.</p><button className="btn btn-primary" onClick={onNavigateHome}>Voltar ao início</button></div></div>;
  const answer = active.answers[currentId];
  const confirmed = !!answer?.confirmed;
  const completed = Object.values(active.answers).filter(a => a.confirmed).length;
  const progressPct = completed / active.questionIds.length * 100;
  return <div className="page-container"><div className="study-shell">
    <div className="study-progress-header"><span className="study-progress-text">QUESTÃO {active.index + 1}/{active.questionIds.length}</span><span className="section-meta">{active.mode === 'review' ? 'Revisão' : 'Estudo'}</span></div>
    <div className="progress-bar" style={{ marginBottom: 16 }} aria-label={`${completed} de ${active.questionIds.length} respondidas`}><span style={{ width: `${progressPct}%` }} /></div>
    <article className="card study-card"><QuestionImage key={question.id} question={question} /><div className="study-body">
      <h2 className="study-prompt">{question.prompt}</h2>
      {question.validationStatus === 'provisional' && <p className="field-hint">Questão provisória — identificação e gabarito aguardam revisão.</p>}
      <div className="study-options" role="radiogroup" aria-label="Alternativas">
        {question.options.map((opt, i) => {
          const selected = answer?.selected === i;
          const correct = i === question.correctOptionIndex;
          let cls = 'study-option';
          if (confirmed) cls += correct ? ' correct' : selected ? ' incorrect' : ' dimmed';
          else if (selected) cls += ' selected';
          return <button key={i} type="button" className={cls} onClick={() => void perform(() => selectActiveAnswer(db, active.sessionId, currentId, i))} disabled={confirmed || busy} aria-pressed={selected}><span className="study-opt-letter">{String.fromCharCode(65 + i)}</span><span>{opt}</span></button>;
        })}
      </div>
      {confirmed && <div className={`study-feedback ${answer.correct ? 'correct' : 'incorrect'}`} role="status"><h3>{answer.correct ? 'Resposta correta!' : 'Resposta incorreta'}</h3><p>A alternativa correta é <strong>{String.fromCharCode(65 + question.correctOptionIndex)}) {question.options[question.correctOptionIndex]}</strong>. {question.explanation || (answer.correct ? 'Continue assim!' : 'Sem explicação cadastrada para esta questão.')}</p></div>}
      {saveError && <p role="alert">{saveError}</p>}
      <div className="study-actions">
        <button className="btn btn-secondary" disabled={active.index === 0 || busy} onClick={() => void perform(() => moveActiveStudy(db, active.sessionId, currentId, -1))}>Questão anterior</button>
        {!confirmed ? <button className="btn btn-primary" onClick={() => void perform(() => confirmActiveAnswer(db, active.sessionId, currentId))} disabled={!answer || busy}><IconCheck width={18} height={18} /> {busy ? 'Salvando...' : 'Confirmar resposta'}</button> :
          <button className="btn btn-primary" disabled={busy} onClick={() => void perform(async () => { if (active.index + 1 < active.questionIds.length) await moveActiveStudy(db, active.sessionId, currentId, 1); else setResult(await finishActiveStudy(db, active.sessionId, currentId)); })}>{active.index + 1 < active.questionIds.length ? 'Próxima questão' : 'Ver resultado'}</button>}
      </div>
    </div></article>
  </div></div>;
}
