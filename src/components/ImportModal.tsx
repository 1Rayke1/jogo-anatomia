import { useRef, useState } from 'react';
import { createId, db } from '../db/database';
import { formatBytes } from '../lib/format';
import { computeSha256 } from '../lib/hash';
import { getPdfPageCount, renderFirstPageThumbnail } from '../lib/pdf';
import { IconAlert, IconCheck, IconClose, IconFile, IconUpload } from './Icons';

interface Props {
  open: boolean;
  onClose: () => void;
  onImported: () => void;
}

type Phase = 'idle' | 'reading' | 'ready' | 'importing' | 'success' | 'error';

interface PendingFile {
  file: File;
  pageCount: number;
  hash?: string;
}

const MAX_FILE_SIZE = 80 * 1024 * 1024; // 80 MB

export function ImportModal({ open, onClose, onImported }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [pending, setPending] = useState<PendingFile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  if (!open) return null;

  const reset = () => {
    setPhase('idle');
    setPending(null);
    setError(null);
    setWarning(null);
    setDragOver(false);
    if (inputRef.current) inputRef.current.value = '';
  };

  const close = () => {
    if (phase === 'importing') return;
    reset();
    onClose();
  };

  const validateAndRead = async (file: File) => {
    setError(null);
    setWarning(null);
    setPending(null);

    const isPdfType = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdfType) {
      setPhase('error');
      setError('Arquivo inválido. Selecione um arquivo PDF (.pdf).');
      return;
    }

    if (file.size <= 0) {
      setPhase('error');
      setError('O arquivo está vazio ou não pôde ser lido.');
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setPhase('error');
      setError(
        `Arquivo muito grande (${formatBytes(file.size)}). O limite atual para importação local é ${formatBytes(MAX_FILE_SIZE)}.`,
      );
      return;
    }

    setPhase('reading');
    try {
      const [pageCount, hash] = await Promise.all([
        getPdfPageCount(file),
        computeSha256(file),
      ]);

      if (!Number.isFinite(pageCount) || pageCount <= 0) {
        throw new Error('PDF sem páginas válidas.');
      }

      if (hash) {
        const existing = await db.documents.where('hash').equals(hash).first();
        if (existing) {
          setPhase('error');
          setError(`Este PDF já foi importado como "${existing.name}".`);
          return;
        }
      } else {
        const byName = await db.documents.where('name').equals(file.name).first();
        if (byName && byName.size === file.size) {
          setWarning('Um arquivo com mesmo nome e tamanho já existe. Você pode importar mesmo assim, se desejar.');
        }
      }

      setPending({ file, pageCount, hash });
      setPhase('ready');
    } catch (err) {
      console.error(err);
      setPhase('error');
      setError('Não foi possível ler este PDF. Verifique se o arquivo está íntegro e é um PDF válido.');
    }
  };

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await validateAndRead(file);
  };

  const onDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    if (phase === 'importing' || phase === 'reading') return;
    const file = e.dataTransfer.files?.[0];
    if (file) await validateAndRead(file);
  };

  const confirmImport = async () => {
    if (!pending) return;
    setPhase('importing');
    setError(null);
    try {
      // Recheck duplicate at confirm time
      if (pending.hash) {
        const existing = await db.documents.where('hash').equals(pending.hash).first();
        if (existing) {
          setPhase('error');
          setError(`Este PDF já foi importado como "${existing.name}".`);
          return;
        }
      }

      let thumbnail: Blob | undefined;
      try {
        thumbnail = await renderFirstPageThumbnail(pending.file);
      } catch {
        thumbnail = undefined;
      }

      const now = new Date().toISOString();
      await db.documents.add({
        id: createId(),
        name: pending.file.name,
        fileBlob: pending.file,
        size: pending.file.size,
        pageCount: pending.pageCount,
        importedAt: now,
        hash: pending.hash,
        progress: 0,
        thumbnail,
      });

      setPhase('success');
      onImported();
    } catch (err) {
      console.error(err);
      setPhase('error');
      setError('Erro ao salvar o PDF no armazenamento local. Verifique o espaço disponível no navegador e tente novamente.');
    }
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Importar PDF" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="modal">
        <div className="modal-header">
          <div>
            <h2 className="modal-title">Importar PDF</h2>
            <p className="modal-subtitle">Selecione um material em PDF para adicionar à sua biblioteca.</p>
          </div>
          <button className="icon-btn" onClick={close} aria-label="Fechar" disabled={phase === 'importing'}>
            <IconClose width={18} height={18} />
          </button>
        </div>

        <div className="modal-body" style={{ display: 'grid', gap: 16 }}>
          <div
            className={`dropzone ${dragOver ? 'drag-over' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
          >
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf,.pdf"
              onChange={onFileChange}
              className="sr-only-input"
              id="pdf-file-input"
              disabled={phase === 'importing' || phase === 'reading'}
            />
            <div className="dropzone-icon"><IconUpload width={24} height={24} /></div>
            <p className="dropzone-title">Arraste um PDF aqui</p>
            <p className="dropzone-text">ou escolha um arquivo do seu dispositivo</p>
            <label htmlFor="pdf-file-input" className={`btn btn-secondary btn-sm ${phase === 'importing' || phase === 'reading' ? 'disabled' : ''}`} style={{ marginTop: 8 }}>
              Selecionar arquivo
            </label>
            <p className="dropzone-hint">Apenas PDF • Armazenamento local no seu dispositivo</p>
          </div>

          {phase === 'reading' && (
            <div className="feedback feedback-info" role="status">
              <span className="spinner" aria-hidden="true" />
              <span>Lendo o PDF e verificando o arquivo...</span>
            </div>
          )}

          {pending && (phase === 'ready' || phase === 'importing') && (
            <div className="file-preview card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <div className="file-preview-icon"><IconFile width={22} height={22} /></div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <p style={{ fontWeight: 650, wordBreak: 'break-word' }}>{pending.file.name}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                    <span className="pill">{pending.pageCount} {pending.pageCount === 1 ? 'página' : 'páginas'}</span>
                    <span className="pill">{formatBytes(pending.file.size)}</span>
                    <span className="pill pill-accent">Pronto para importar</span>
                  </div>
                </div>
              </div>
              {warning && <div className="feedback feedback-warning" style={{ marginTop: 12 }}><IconAlert width={18} height={18} /><span>{warning}</span></div>}
            </div>
          )}

          {phase === 'importing' && (
            <div className="feedback feedback-info" role="status">
              <span className="spinner" aria-hidden="true" />
              <span>Salvando PDF no armazenamento local...</span>
            </div>
          )}

          {phase === 'success' && (
            <div className="feedback feedback-success" role="status">
              <IconCheck width={18} height={18} />
              <span>PDF importado com sucesso! Ele já está disponível na sua biblioteca.</span>
            </div>
          )}

          {error && (
            <div className="feedback feedback-error" role="alert">
              <IconAlert width={18} height={18} />
              <span>{error}</span>
            </div>
          )}
        </div>

        <div className="modal-footer">
          {phase === 'success' ? (
            <>
              <button className="btn btn-secondary" onClick={reset}>Importar outro</button>
              <button className="btn btn-primary" onClick={close}>Concluir</button>
            </>
          ) : (
            <>
              <button className="btn btn-ghost" onClick={close} disabled={phase === 'importing'}>Cancelar</button>
              <button
                className="btn btn-primary"
                onClick={confirmImport}
                disabled={phase !== 'ready' && !(phase === 'error' && !!pending)}
              >
                {phase === 'importing' ? 'Importando...' : 'Confirmar importação'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
