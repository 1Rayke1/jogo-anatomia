import { useCallback, useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';
import { db } from '../db/database';
import { loadPdfFromBlob } from '../lib/pdf';
import { useDocument } from '../hooks/useDocuments';
import { QuestionEditor } from '../components/QuestionEditor';
import { IconArrowLeft, IconChevronLeft, IconChevronRight, IconCrop, IconZoomIn, IconZoomOut } from '../components/Icons';
import { clamp, normalizeRect, rectToCanvasPixels, type CropRect } from '../lib/crop';

interface Props {
  documentId: string;
  onBack: () => void;
  onQuestionSaved?: () => void;
  recropQuestionId?: string | null;
  onRecropDone?: () => void;
  initialPage?: number;
}

type Rect = CropRect; // in CSS pixels relative to canvas display box

type DragMode =
  | { kind: 'new'; startX: number; startY: number }
  | { kind: 'move'; startX: number; startY: number; orig: Rect }
  | { kind: 'handle'; handle: string; startX: number; startY: number; orig: Rect };

const MIN_SCALE = 0.5;
const MAX_SCALE = 3;
const SCALE_STEP = 0.15;
const MIN_CROP_SIZE = 16;

export function PdfViewerPage({ documentId, onBack, onQuestionSaved, recropQuestionId, onRecropDone, initialPage }: Props) {
  const { document: doc, isLoading: docLoading } = useDocument(documentId);
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [scale, setScale] = useState(1);
  const [fitWidth, setFitWidth] = useState(true);
  const [loading, setLoading] = useState(true);
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pageInput, setPageInput] = useState('1');

  // Crop / question flow
  const [cropMode, setCropMode] = useState(false);
  const [cropRect, setCropRect] = useState<Rect | null>(null);
  const [drag, setDrag] = useState<DragMode | null>(null);
  const [cropImageBlob, setCropImageBlob] = useState<Blob | undefined>(undefined);
  const [editorOpen, setEditorOpen] = useState(false);
  const [canvasSize, setCanvasSize] = useState({ w: 0, h: 0 });

  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (recropQuestionId) {
      const t = window.setTimeout(() => {
        setCropMode(true);
        setCropRect(null);
        setDrag(null);
      }, 0);
      return () => window.clearTimeout(t);
    }
  }, [recropQuestionId]);
  const wrapRef = useRef<HTMLDivElement>(null);
  const renderTaskRef = useRef<RenderTask | null>(null);
  const pdfRef = useRef<PDFDocumentProxy | null>(null);
  const initialPageRef = useRef(initialPage);
  useEffect(() => { initialPageRef.current = initialPage; }, [initialPage]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      setPdf(null);
      setNumPages(0);
      setPageNumber(1);
      setPageInput('1');
      try {
        const record = await db.documents.get(documentId);
        if (!record) {
          if (!cancelled) setError('Material não encontrado na biblioteca local.');
          return;
        }
        db.documents.update(documentId, { lastOpenedAt: new Date().toISOString() }).catch(() => {});
        const loaded = await loadPdfFromBlob(record.fileBlob);
        if (cancelled) {
          await loaded.loadingTask.destroy();
          return;
        }
        pdfRef.current = loaded;
        setPdf(loaded);
        setNumPages(loaded.numPages);
        const requestedPage = initialPageRef.current;
        const startPage = requestedPage && requestedPage >= 1 && requestedPage <= loaded.numPages ? requestedPage : 1;
        setPageNumber(startPage);
        setPageInput(String(startPage));
      } catch (err) {
        console.error(err);
        if (!cancelled) setError('Não foi possível abrir este PDF. O arquivo pode estar corrompido ou indisponível no armazenamento local.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
      renderTaskRef.current?.cancel();
      renderTaskRef.current = null;
      if (pdfRef.current) {
        pdfRef.current.loadingTask.destroy().catch(() => {});
        pdfRef.current = null;
      }
    };
  }, [documentId]);

  const computeFitScale = useCallback(async (currentPdf: PDFDocumentProxy, page: number) => {
    const wrap = wrapRef.current;
    if (!wrap) return 1;
    const p = await currentPdf.getPage(page);
    const viewport = p.getViewport({ scale: 1 });
    const available = Math.max(280, wrap.clientWidth - 24);
    const nextScale = available / viewport.width;
    return Math.min(MAX_SCALE, Math.max(MIN_SCALE, nextScale));
  }, []);

  useEffect(() => {
    if (!fitWidth || !pdf) return;
    const wrap = wrapRef.current;
    if (!wrap) return;
    let raf = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(async () => {
        try {
          const s = await computeFitScale(pdf, pageNumber);
          setScale((prev) => (Math.abs(prev - s) > 0.01 ? s : prev));
        } catch { /* ignore */ }
      });
    });
    observer.observe(wrap);
    return () => { cancelAnimationFrame(raf); observer.disconnect(); };
  }, [fitWidth, pdf, pageNumber, computeFitScale]);

  useEffect(() => {
    if (!fitWidth || !pdf) return;
    let cancelled = false;
    (async () => {
      try {
        const s = await computeFitScale(pdf, pageNumber);
        if (!cancelled) setScale(s);
      } catch { /* ignore */ }
    })();
    return () => { cancelled = true; };
  }, [fitWidth, pdf, pageNumber, computeFitScale]);

  useEffect(() => {
    if (!pdf || !canvasRef.current) return;
    let cancelled = false;
    const render = async () => {
      setRendering(true);
      try {
        renderTaskRef.current?.cancel();
        const page = await pdf.getPage(pageNumber);
        if (cancelled) return;
        const viewport = page.getViewport({ scale });
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const dpr = window.devicePixelRatio || 1;
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, viewport.width, viewport.height);
        const task = page.render({ canvas, canvasContext: ctx, viewport });
        renderTaskRef.current = task;
        await task.promise;
        if (!cancelled) {
          setCanvasSize({ w: Math.floor(viewport.width), h: Math.floor(viewport.height) });
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('Rendering cancelled') || cancelled) return;
        console.error(err);
        if (!cancelled) setError('Erro ao renderizar a página do PDF.');
      } finally {
        if (!cancelled) setRendering(false);
      }
    };
    render();
    return () => { cancelled = true; renderTaskRef.current?.cancel(); };
  }, [pdf, pageNumber, scale]);

  const resetCrop = () => {
    setCropRect(null);
    setDrag(null);
  };

  useEffect(() => {
    const t = window.setTimeout(() => {
      setCropRect(null);
      setDrag(null);
    }, 0);
    return () => window.clearTimeout(t);
  }, [scale]);

  const exitCropMode = () => {
    setCropMode(false);
    setCropRect(null);
    setDrag(null);
  };

  const goToPage = (n: number) => {
    if (!numPages) return;
    const clamped = Math.min(numPages, Math.max(1, n));
    setPageNumber(clamped);
    setPageInput(String(clamped));
    // Reset crop on page change
    setCropRect(null);
    setDrag(null);
  };

  const commitPageInput = () => {
    const n = parseInt(pageInput, 10);
    if (Number.isFinite(n)) goToPage(n);
    else setPageInput(String(pageNumber));
  };

  const zoomIn = () => { setFitWidth(false); setScale((s) => Math.min(MAX_SCALE, +(s + SCALE_STEP).toFixed(2))); };
  const zoomOut = () => { setFitWidth(false); setScale((s) => Math.max(MIN_SCALE, +(s - SCALE_STEP).toFixed(2))); };
  const enableFitWidth = () => setFitWidth(true);

  const getCanvasPoint = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: clamp(clientX - rect.left, 0, rect.width),
      y: clamp(clientY - rect.top, 0, rect.height),
      width: rect.width,
      height: rect.height,
    };
  };

  const onCropPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!cropMode) return;
    const pt = getCanvasPoint(e.clientX, e.clientY);
    if (!pt) return;
    (e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
    const target = e.target as Element;
    const handle = target.getAttribute('data-handle');
    if (handle && cropRect) {
      setDrag({ kind: 'handle', handle, startX: pt.x, startY: pt.y, orig: { ...cropRect } });
      return;
    }
    if (cropRect && pt.x >= cropRect.x && pt.x <= cropRect.x + cropRect.w && pt.y >= cropRect.y && pt.y <= cropRect.y + cropRect.h) {
      setDrag({ kind: 'move', startX: pt.x, startY: pt.y, orig: { ...cropRect } });
      return;
    }
    setDrag({ kind: 'new', startX: pt.x, startY: pt.y });
    setCropRect({ x: pt.x, y: pt.y, w: 0, h: 0 });
  };

  const onCropPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drag) return;
    const pt = getCanvasPoint(e.clientX, e.clientY);
    if (!pt) return;
    if (drag.kind === 'new') {
      const nr = normalizeRect({ x: drag.startX, y: drag.startY, w: pt.x - drag.startX, h: pt.y - drag.startY }, pt.width, pt.height);
      setCropRect(nr);
      return;
    }
    if (drag.kind === 'move') {
      const dx = pt.x - drag.startX;
      const dy = pt.y - drag.startY;
      const w = drag.orig.w;
      const h = drag.orig.h;
      const x = clamp(drag.orig.x + dx, 0, pt.width - w);
      const y = clamp(drag.orig.y + dy, 0, pt.height - h);
      setCropRect({ x, y, w, h });
      return;
    }
    if (drag.kind === 'handle') {
      const dx = pt.x - drag.startX;
      const dy = pt.y - drag.startY;
      let { x, y, w, h } = drag.orig;
      const handle = drag.handle;
      if (handle.includes('e')) w = drag.orig.w + dx;
      if (handle.includes('s')) h = drag.orig.h + dy;
      if (handle.includes('w')) { x = drag.orig.x + dx; w = drag.orig.w - dx; }
      if (handle.includes('n')) { y = drag.orig.y + dy; h = drag.orig.h - dy; }
      const nr = normalizeRect({ x, y, w, h }, pt.width, pt.height);
      setCropRect(nr);
    }
  };

  const onCropPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (drag) {
      try { (e.currentTarget as SVGSVGElement).releasePointerCapture(e.pointerId); } catch {}
      setDrag(null);
      setCropRect((r) => (r && r.w >= MIN_CROP_SIZE && r.h >= MIN_CROP_SIZE ? r : null));
    }
  };

  const confirmCrop = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !cropRect) return;
    if (cropRect.w < MIN_CROP_SIZE || cropRect.h < MIN_CROP_SIZE) return;
    const dpr = window.devicePixelRatio || 1;
    const { sx, sy, sw, sh } = rectToCanvasPixels(cropRect, dpr);
    if (sw <= 0 || sh <= 0) return;
    const out = document.createElement('canvas');
    out.width = sw;
    out.height = sh;
    const ctx = out.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);
    const blob = await new Promise<Blob | undefined>((resolve) => out.toBlob((b) => resolve(b ?? undefined), 'image/png'));
    if (!blob) return;

    if (recropQuestionId) {
      try {
        await db.questions.update(recropQuestionId, {
          imageCrop: blob,
          sourcePage: pageNumber,
          marker: null,
          updatedAt: new Date().toISOString(),
        });
        setCropMode(false);
        setCropRect(null);
        onRecropDone?.();
      } catch (err) {
        console.error(err);
        alert('Não foi possível atualizar a imagem da questão.');
      }
      return;
    }

    setCropImageBlob(blob);
    setEditorOpen(true);
    setCropMode(false);
  };

  const cropHandles = (r: Rect) => {
    const pts: { id: string; x: number; y: number; cls: string }[] = [
      { id: 'nw', x: r.x, y: r.y, cls: 'nw' },
      { id: 'n', x: r.x + r.w / 2, y: r.y, cls: 'n' },
      { id: 'ne', x: r.x + r.w, y: r.y, cls: 'ne' },
      { id: 'e', x: r.x + r.w, y: r.y + r.h / 2, cls: 'e' },
      { id: 'se', x: r.x + r.w, y: r.y + r.h, cls: 'se' },
      { id: 's', x: r.x + r.w / 2, y: r.y + r.h, cls: 's' },
      { id: 'sw', x: r.x, y: r.y + r.h, cls: 'sw' },
      { id: 'w', x: r.x, y: r.y + r.h / 2, cls: 'w' },
    ];
    return pts;
  };

  const displayW = canvasSize.w;
  const displayH = canvasSize.h;

  return (
    <div className="page-container">
      <div className="viewer-shell">
        <div className="viewer-topbar">
          <button className="btn btn-ghost btn-sm" onClick={onBack} aria-label="Voltar para biblioteca">
            <IconArrowLeft width={18} height={18} />
            Voltar
          </button>
          <div className="viewer-title-wrap">
            <div className="viewer-doc-name" title={doc?.name}>{doc?.name ?? 'Abrindo material...'}</div>
            <div className="viewer-doc-meta">
              {numPages > 0 ? `${numPages} ${numPages === 1 ? 'página' : 'páginas'}` : 'Carregando PDF'}
            </div>
          </div>
          <button
            className={`btn btn-sm ${cropMode ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => {
              if (cropMode) {
                if (recropQuestionId) { onRecropDone?.(); return; }
                exitCropMode();
              } else {
                setCropMode(true);
                setCropRect(null);
              }
            }}
            disabled={loading || !!error}
          >
            <IconCrop width={16} height={16} />
            {cropMode ? (recropQuestionId ? 'Cancelar substituição' : 'Cancelar recorte') : 'Criar questão a partir desta página'}
          </button>
        </div>

        <div className="viewer-controls" aria-label="Controles do PDF">
          <div className="viewer-nav">
            <button className="icon-btn" onClick={() => goToPage(pageNumber - 1)} disabled={pageNumber <= 1 || loading || !!error} aria-label="Página anterior">
              <IconChevronLeft width={18} height={18} />
            </button>
            <div className="page-input-wrap">
              <input
                className="page-input"
                type="number"
                min={1}
                max={numPages || 1}
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                onBlur={commitPageInput}
                onKeyDown={(e) => { if (e.key === 'Enter') { commitPageInput(); (e.target as HTMLInputElement).blur(); } }}
                aria-label="Número da página"
                disabled={!numPages || loading || !!error}
              />
              <span>/ {numPages || '—'}</span>
            </div>
            <button className="icon-btn" onClick={() => goToPage(pageNumber + 1)} disabled={pageNumber >= numPages || loading || !!error} aria-label="Próxima página">
              <IconChevronRight width={18} height={18} />
            </button>
          </div>
          <div className="viewer-zoom">
            <button className="icon-btn" onClick={zoomOut} disabled={scale <= MIN_SCALE || loading || !!error} aria-label="Reduzir zoom">
              <IconZoomOut width={18} height={18} />
            </button>
            <span className="zoom-label" aria-live="polite">{Math.round(scale * 100)}%</span>
            <button className="icon-btn" onClick={zoomIn} disabled={scale >= MAX_SCALE || loading || !!error} aria-label="Aumentar zoom">
              <IconZoomIn width={18} height={18} />
            </button>
            <button className={`btn btn-sm ${fitWidth ? 'btn-primary' : 'btn-secondary'}`} onClick={enableFitWidth} disabled={loading || !!error}>
              Ajustar largura
            </button>
          </div>
        </div>

        {cropMode && (
          <div className="crop-toolbar" role="status">
            <span className="crop-hint">
              {recropQuestionId
                ? (cropRect ? 'Ajuste o retângulo e confirme para substituir a imagem da questão.' : 'Selecione a nova área para substituir a imagem da questão.')
                : (cropRect ? 'Ajuste o retângulo e confirme o recorte para criar a questão.' : 'Arraste sobre a página para selecionar a área da questão.')}
            </span>
            <span className="spacer" />
            {cropRect && <button className="btn btn-ghost btn-sm" onClick={resetCrop}>Refazer seleção</button>}
            <button className="btn btn-primary btn-sm" onClick={confirmCrop} disabled={!cropRect || cropRect.w < MIN_CROP_SIZE || cropRect.h < MIN_CROP_SIZE}>
              Confirmar recorte
            </button>
          </div>
        )}

        <div className="viewer-canvas-wrap" ref={wrapRef}>
          {loading || docLoading ? (
            <div className="viewer-loading" role="status">
              <span className="spinner" aria-hidden="true" />
              <span>Carregando PDF...</span>
            </div>
          ) : error ? (
            <div className="viewer-error" role="alert">
              <p>{error}</p>
              <button className="btn btn-secondary btn-sm" onClick={onBack}>Voltar para biblioteca</button>
            </div>
          ) : (
            <div className="crop-stage">
              <canvas ref={canvasRef} aria-label={`Página ${pageNumber} de ${numPages}`} />
              {cropMode && (
                <svg
                  className="crop-overlay"
                  width={displayW || undefined}
                  height={displayH || undefined}
                  viewBox={`0 0 ${displayW || 1} ${displayH || 1}`}
                  onPointerDown={onCropPointerDown}
                  onPointerMove={onCropPointerMove}
                  onPointerUp={onCropPointerUp}
                  onPointerCancel={onCropPointerUp}
                >
                  <defs>
                    <mask id="crop-mask">
                      <rect x="0" y="0" width={displayW} height={displayH} fill="white" />
                      {cropRect && <rect x={cropRect.x} y={cropRect.y} width={cropRect.w} height={cropRect.h} fill="black" />}
                    </mask>
                  </defs>
                  <rect x="0" y="0" width={displayW} height={displayH} className="crop-shade" mask="url(#crop-mask)" />
                  {cropRect && (
                    <>
                      <rect x={cropRect.x} y={cropRect.y} width={cropRect.w} height={cropRect.h} className="crop-rect" />
                      {cropHandles(cropRect).map((h) => (
                        <rect
                          key={h.id}
                          data-handle={h.id}
                          x={h.x - 6}
                          y={h.y - 6}
                          width={12}
                          height={12}
                          rx={2}
                          className={`crop-handle ${h.cls}`}
                        />
                      ))}
                    </>
                  )}
                </svg>
              )}
            </div>
          )}
        </div>
        {rendering && !loading && !error && (
          <p style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-dim)' }}>Renderizando página...</p>
        )}
      </div>

      <QuestionEditor
        open={editorOpen}
        onClose={() => { setEditorOpen(false); }}
        onSaved={() => {
          setEditorOpen(false);
          setCropImageBlob(undefined);
          setCropRect(null);
          onQuestionSaved?.();
        }}
        documentId={documentId}
        documentName={doc?.name ?? 'Documento'}
        sourcePage={pageNumber}
        initialImage={cropImageBlob}
        onRequestRecrop={() => {
          setEditorOpen(false);
          setCropMode(true);
        }}
      />
    </div>
  );
}
