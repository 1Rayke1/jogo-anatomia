import { useEffect, useState } from 'react';
import type { DocumentRecord } from '../types';
import { formatDate } from '../lib/format';
import { IconFile, IconTrash } from './Icons';

interface Props {
  doc: DocumentRecord;
  onOpen: (id: string) => void;
  onDelete: (doc: DocumentRecord) => void;
  compact?: boolean;
}

export function DocumentCard({ doc, onOpen, onDelete, compact }: Props) {
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!doc.thumbnail) {
      return;
    }
    const url = URL.createObjectURL(doc.thumbnail);
    const timer = window.setTimeout(() => setObjectUrl(url), 0);
    return () => {
      window.clearTimeout(timer);
      URL.revokeObjectURL(url);
      setObjectUrl(null);
    };
  }, [doc.thumbnail]);

  const thumbUrl = doc.thumbnail ? objectUrl : null;

  return (
    <article className="card doc-card">
      <div className="doc-thumb" aria-hidden="true">
        {thumbUrl ? (
          <img src={thumbUrl} alt="" loading="lazy" />
        ) : (
          <div className="doc-thumb-placeholder">
            <div className="thumb-icon"><IconFile width={24} height={24} /></div>
            <span>PDF</span>
          </div>
        )}
      </div>
      <div className="doc-body">
        <div>
          <h3 className="doc-name" title={doc.name}>{doc.name}</h3>
          <div className="doc-meta" style={{ marginTop: 8 }}>
            <span>{doc.pageCount} {doc.pageCount === 1 ? 'página' : 'páginas'}</span>
            <span aria-hidden="true">•</span>
            <span>{formatDate(doc.importedAt)}</span>
          </div>
        </div>

        <div className="doc-progress">
          <div className="doc-progress-row">
            <span>Progresso de estudo</span>
            <span>{Math.round(doc.progress || 0)}%</span>
          </div>
          <div className="progress-bar" aria-hidden="true">
            <span style={{ width: `${Math.max(0, Math.min(100, doc.progress || 0))}%` }} />
          </div>
        </div>

        <div className="doc-actions">
          <button className="btn btn-primary btn-sm" onClick={() => onOpen(doc.id)}>
            Abrir
          </button>
          {!compact && (
            <button className="btn btn-danger btn-sm" onClick={() => onDelete(doc)} aria-label={`Excluir ${doc.name}`}>
              <IconTrash width={16} height={16} />
              Excluir
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
