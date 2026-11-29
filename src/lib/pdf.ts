import { getDocument, GlobalWorkerOptions, type PDFDocumentProxy } from 'pdfjs-dist';
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

GlobalWorkerOptions.workerSrc = workerSrc;

export async function loadPdfFromBlob(blob: Blob): Promise<PDFDocumentProxy> {
  const data = await blob.arrayBuffer();
  const task = getDocument({ data });
  return task.promise;
}

export async function getPdfPageCount(blob: Blob): Promise<number> {
  const pdf = await loadPdfFromBlob(blob);
  try {
    return pdf.numPages;
  } finally {
    await pdf.loadingTask.destroy();
  }
}

export async function renderFirstPageThumbnail(
  blob: Blob,
  maxWidth = 480,
): Promise<Blob | undefined> {
  const pdf = await loadPdfFromBlob(blob);
  try {
    const page = await pdf.getPage(1);
    const viewport = page.getViewport({ scale: 1 });
    const scale = maxWidth / viewport.width;
    const scaled = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(scaled.width));
    canvas.height = Math.max(1, Math.floor(scaled.height));
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvas, canvasContext: ctx, viewport: scaled }).promise;
    const thumb = await new Promise<Blob | undefined>((resolve) => {
      canvas.toBlob((b) => resolve(b ?? undefined), 'image/jpeg', 0.82);
    });
    return thumb;
  } finally {
    await pdf.loadingTask.destroy();
  }
}
