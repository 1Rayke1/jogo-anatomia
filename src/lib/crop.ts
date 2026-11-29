export interface CropRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export function normalizeRect(a: CropRect, boundsW: number, boundsH: number): CropRect {
  let { x, y, w, h } = a;
  if (w < 0) {
    x += w;
    w = -w;
  }
  if (h < 0) {
    y += h;
    h = -h;
  }
  x = clamp(x, 0, boundsW);
  y = clamp(y, 0, boundsH);
  w = clamp(w, 0, boundsW - x);
  h = clamp(h, 0, boundsH - y);
  return { x, y, w, h };
}

export function rectToCanvasPixels(rect: CropRect, dpr: number) {
  return {
    sx: Math.round(rect.x * dpr),
    sy: Math.round(rect.y * dpr),
    sw: Math.round(rect.w * dpr),
    sh: Math.round(rect.h * dpr),
  };
}
