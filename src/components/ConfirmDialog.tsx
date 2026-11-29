import { IconAlert, IconClose } from './Icons';

interface Props {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'default';
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  tone = 'default',
  busy,
  onConfirm,
  onClose,
}: Props) {
  if (!open) return null;
  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}>
      <div className="modal" style={{ maxWidth: 520 }}>
        <div className="modal-header">
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            {tone === 'danger' && (
              <div style={{ width: 40, height: 40, borderRadius: 12, display: 'grid', placeItems: 'center', background: 'rgba(248,113,113,0.12)', color: '#f87171', flex: '0 0 40px' }}>
                <IconAlert width={20} height={20} />
              </div>
            )}
            <div>
              <h2 className="modal-title">{title}</h2>
              <p className="modal-subtitle">{description}</p>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Fechar" disabled={busy}>
            <IconClose width={18} height={18} />
          </button>
        </div>
        <div className="modal-footer" style={{ paddingTop: 20 }}>
          <button className="btn btn-ghost" onClick={onClose} disabled={busy}>{cancelLabel}</button>
          <button className={`btn ${tone === 'danger' ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm} disabled={busy}>
            {busy ? 'Aguarde...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
