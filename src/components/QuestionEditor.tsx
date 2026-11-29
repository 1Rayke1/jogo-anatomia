import { useEffect, useMemo, useRef, useState } from 'react';
import { db, createId } from '../db/database';
import type { MarkerPoint, QuestionDifficulty, QuestionRecord } from '../types';
import { IconAlert, IconCheck, IconClose, IconTarget } from './Icons';
import { validateQuestionDraft } from '../lib/questionValidation';

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: (questionId: string) => void;
  documentId: string;
  documentName: string;
  sourcePage: number;
  initialImage?: Blob;
  existingQuestion?: QuestionRecord | null;
  onRequestRecrop?: () => void;
}

function emptyOptions() {
  return ['', '', '', ''];
}

export function QuestionEditor({
  open,
  onClose,
  onSaved,
  documentId,
  documentName,
  sourcePage,
  initialImage,
  existingQuestion,
  onRequestRecrop,
}: Props) {
  const [imageBlob, setImageBlob] = useState<Blob | undefined>(undefined);
  const [rawImageUrl, setRawImageUrl] = useState<string | null>(null);
  const imageUrl = imageBlob ? rawImageUrl : null;
  const [prompt, setPrompt] = useState('Qual estrutura anatômica está indicada na imagem?');
  const [options, setOptions] = useState<string[]>(emptyOptions());
  const [correctIndex, setCorrectIndex] = useState<number>(0);
  const [explanation, setExplanation] = useState('');
  const [discipline, setDiscipline] = useState('');
  const [system, setSystem] = useState('');
  const [theme, setTheme] = useState('');
  const [subtheme, setSubtheme] = useState('');
  const [source, setSource] = useState('');
  const [difficulty, setDifficulty] = useState<QuestionDifficulty | ''>('');
  const [marker, setMarker] = useState<MarkerPoint | null>(null);
  const [markerMode, setMarkerMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draggingMarker, setDraggingMarker] = useState(false);
  const imageAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => {
      setError(null);
      setSaving(false);
      setMarkerMode(false);
      setDraggingMarker(false);
      if (existingQuestion) {
        setImageBlob(existingQuestion.imageCrop);
        setPrompt(existingQuestion.prompt || '');
        setOptions(existingQuestion.options.length === 4 ? [...existingQuestion.options] : emptyOptions());
        setCorrectIndex(
          Number.isInteger(existingQuestion.correctOptionIndex) &&
            existingQuestion.correctOptionIndex >= 0 &&
            existingQuestion.correctOptionIndex < 4
            ? existingQuestion.correctOptionIndex
            : 0,
        );
        setExplanation(existingQuestion.explanation || '');
        setDiscipline(existingQuestion.discipline || '');
        setSystem(existingQuestion.system || '');
        setTheme(existingQuestion.theme || '');
        setSubtheme(existingQuestion.subtheme || '');
        setSource(existingQuestion.source || '');
        setDifficulty((existingQuestion.difficulty as QuestionDifficulty | '') || '');
        setMarker(existingQuestion.marker ?? null);
      } else {
        setImageBlob(initialImage);
        setPrompt('Qual estrutura anatômica está indicada na imagem?');
        setOptions(emptyOptions());
        setCorrectIndex(0);
        setExplanation('');
        setDiscipline('');
        setSystem('');
        setTheme('');
        setSubtheme('');
        setSource('');
        setDifficulty('');
        setMarker(null);
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, [open, existingQuestion, initialImage]);

  useEffect(() => {
    if (!imageBlob) return;
    const url = URL.createObjectURL(imageBlob);
    const t = window.setTimeout(() => setRawImageUrl(url), 0);
    return () => {
      window.clearTimeout(t);
      URL.revokeObjectURL(url);
      setRawImageUrl(null);
    };
  }, [imageBlob]);

  const canSave = useMemo(
    () =>
      (Boolean(marker) || Boolean(existingQuestion && !existingQuestion.marker)) && validateQuestionDraft({
        imagePresent: !!imageBlob,
        prompt,
        options,
        correctOptionIndex: correctIndex,
      }).ok,
    [imageBlob, prompt, options, correctIndex, marker, existingQuestion],
  );

  if (!open) return null;

  const updateOption = (idx: number, value: string) => {
    setOptions((prev) => prev.map((o, i) => (i === idx ? value : o)));
  };

  const setMarkerFromEvent = (clientX: number, clientY: number) => {
    const el = imageAreaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
    setMarker({ x, y });
  };

  const onImageAreaPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!markerMode && !marker) return;
    if (!imageUrl) return;
    e.preventDefault();
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    setDraggingMarker(true);
    setMarkerFromEvent(e.clientX, e.clientY);
  };

  const onImageAreaPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingMarker) return;
    setMarkerFromEvent(e.clientX, e.clientY);
  };

  const onImageAreaPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingMarker) return;
    setDraggingMarker(false);
    try { (e.currentTarget as HTMLDivElement).releasePointerCapture(e.pointerId); } catch {}
  };

  const handleSave = async () => {
    setError(null);
    const validation = validateQuestionDraft({
      imagePresent: !!imageBlob,
      prompt,
      options,
      correctOptionIndex: correctIndex,
    });
    if (!validation.ok) { setError(validation.error); return; }
    if (!imageBlob) return;
    if (!marker && !existingQuestion) { setError('Posicione o marcador na imagem.'); return; }

    setSaving(true);
    try {
      const now = new Date().toISOString();
      const payload = {
        documentId,
        sourcePage,
        imageCrop: imageBlob,
        prompt: prompt.trim(),
        options: options.map((o) => o.trim()),
        correctOptionIndex: correctIndex,
        explanation: explanation.trim(),
        discipline: discipline.trim(),
        system: system.trim(),
        theme: theme.trim(),
        subtheme: subtheme.trim(),
        source: source.trim(),
        difficulty,
        tags: [discipline, system, theme, subtheme].map((t) => t.trim()).filter(Boolean),
        marker: marker ?? null,
        updatedAt: now,
      };
      if (existingQuestion) {
        await db.questions.update(existingQuestion.id, payload);
        onSaved(existingQuestion.id);
      } else {
        const id = createId();
        await db.questions.add({
          id,
          ...payload,
          favorite: false,
          createdAt: now,
        });
        onSaved(id);
      }
    } catch (err) {
      console.error(err);
      setError('Não foi possível salvar a questão. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label={existingQuestion ? 'Editar questão' : 'Nova questão'} onMouseDown={(e) => e.target === e.currentTarget && !saving && onClose()}>
      <div className="modal modal-lg">
        <div className="modal-header">
          <div>
            <h2 className="modal-title">{existingQuestion ? 'Editar questão' : 'Nova questão'}</h2>
            <p className="modal-subtitle">
              {documentName} • Página {sourcePage}
            </p>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Fechar" disabled={saving}>
            <IconClose width={18} height={18} />
          </button>
        </div>

        <div className="modal-body" style={{ display: 'grid', gap: 20 }}>
          <section>
            <div className="field-label-row">
              <label className="field-label">Imagem da questão</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {onRequestRecrop && (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={onRequestRecrop} disabled={saving}>
                    Voltar ao PDF
                  </button>
                )}
              </div>
            </div>

            <div className="q-image-editor card">
              {imageUrl ? (
                <div className={`q-image-area ${markerMode || marker ? 'marker-active' : ''}`}>
                  <div
                    ref={imageAreaRef}
                    className="q-image-inner"
                    onPointerDown={onImageAreaPointerDown}
                    onPointerMove={onImageAreaPointerMove}
                    onPointerUp={onImageAreaPointerUp}
                    onPointerCancel={onImageAreaPointerUp}
                  >
                    <img src={imageUrl} alt="Recorte selecionado para a questão" draggable={false} />
                    {marker && (
                      <div
                        className={`q-marker ${existingQuestion?.validationStatus === 'provisional' ? 'q-marker-red' : ''}`}
                        style={{ left: `${marker.x * 100}%`, top: `${marker.y * 100}%` }}
                        aria-hidden="true"
                      >
                        <span className="q-marker-dot" />
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="empty-state" style={{ margin: 12 }}>
                  <p>Nenhuma imagem selecionada.</p>
                </div>
              )}
              <div className="q-image-actions">
                <button
                  type="button"
                  className={`btn btn-sm ${markerMode ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setMarkerMode((v) => !v)}
                  disabled={!imageUrl || saving || !!existingQuestion?.markerEmbedded}
                >
                  <IconTarget width={16} height={16} />
                  {marker ? (markerMode ? 'Ajustar marcador' : 'Reposicionar marcador') : 'Adicionar marcador'}
                </button>
                {marker && (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setMarker(null); setMarkerMode(false); }} disabled={saving}>
                    Remover marcador
                  </button>
                )}
                <span className="field-hint" style={{ marginLeft: 'auto' }}>
                  {existingQuestion?.markerEmbedded ? 'O marcador já está na imagem original.' : markerMode ? 'Toque/clique na imagem para posicionar o marcador.' : marker ? 'Marcador ativo na imagem.' : 'Posicione o marcador na imagem para criar a questão.'}
                </span>
              </div>
            </div>
          </section>

          <section className="field">
            <label className="field-label" htmlFor="q-prompt">Enunciado</label>
            <textarea
              id="q-prompt"
              className="input textarea"
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ex: Qual estrutura anatômica está indicada na imagem?"
              disabled={saving}
            />
          </section>

          <section className="field">
            <div className="field-label-row">
              <label className="field-label">Alternativas</label>
              <span className="field-hint">Marque a resposta correta</span>
            </div>
            <div className="options-editor">
              {options.map((opt, idx) => {
                const letter = String.fromCharCode(65 + idx);
                const selected = correctIndex === idx;
                return (
                  <div key={idx} className={`option-edit-row ${selected ? 'correct' : ''}`}>
                    <label className="option-radio" title={`Marcar ${letter} como correta`}>
                      <input
                        type="radio"
                        name="correct-option"
                        checked={selected}
                        onChange={() => setCorrectIndex(idx)}
                        disabled={saving}
                      />
                      <span className="option-letter">{letter}</span>
                    </label>
                    <input
                      className="input"
                      value={opt}
                      onChange={(e) => updateOption(idx, e.target.value)}
                      placeholder={`Alternativa ${letter}`}
                      disabled={saving}
                      aria-label={`Alternativa ${letter}`}
                    />
                  </div>
                );
              })}
            </div>
          </section>

          <section className="field">
            <label className="field-label" htmlFor="q-explanation">Explicação (opcional)</label>
            <textarea
              id="q-explanation"
              className="input textarea"
              rows={3}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Explique por que a resposta correta é a correta."
              disabled={saving}
            />
          </section>

          <section className="field">
            <div className="field-label-row">
              <label className="field-label">Organização do conteúdo</label>
              <span className="field-hint">Opcional, mas recomendado</span>
            </div>
            <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
              <div className="field">
                <label className="field-label" htmlFor="q-discipline">Disciplina / sistema</label>
                <input id="q-discipline" className="input" value={discipline} onChange={(e) => setDiscipline(e.target.value)} placeholder="Ex: Anatomia Humana" disabled={saving} />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="q-system">Sistema / região</label>
                <input id="q-system" className="input" value={system} onChange={(e) => setSystem(e.target.value)} placeholder="Ex: Sistema esquelético" disabled={saving} />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="q-theme">Tema</label>
                <input id="q-theme" className="input" value={theme} onChange={(e) => setTheme(e.target.value)} placeholder="Ex: Fêmur" disabled={saving} />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="q-subtheme">Subtema</label>
                <input id="q-subtheme" className="input" value={subtheme} onChange={(e) => setSubtheme(e.target.value)} placeholder="Ex: Acidentes ósseos" disabled={saving} />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="q-source">Fonte do conteúdo</label>
                <input id="q-source" className="input" value={source} onChange={(e) => setSource(e.target.value)} placeholder="Ex: Aula 3, PDF de osteologia" disabled={saving} />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="q-difficulty">Dificuldade</label>
                <select id="q-difficulty" className="input" value={difficulty} onChange={(e) => setDifficulty(e.target.value as QuestionDifficulty | '')} disabled={saving}>
                  <option value="">Não definida</option>
                  <option value="fácil">Fácil</option>
                  <option value="médio">Médio</option>
                  <option value="difícil">Difícil</option>
                </select>
              </div>
            </div>
          </section>

          {error && (
            <div className="feedback feedback-error" role="alert">
              <IconAlert width={18} height={18} />
              <span>{error}</span>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose} disabled={saving}>Cancelar</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving || !canSave}>
            <IconCheck width={18} height={18} />
            {saving ? 'Salvando...' : existingQuestion ? 'Salvar alterações' : 'Salvar questão'}
          </button>
        </div>
      </div>
    </div>
  );
}
