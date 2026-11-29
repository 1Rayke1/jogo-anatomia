import { describe, expect, it } from 'vitest';
import { clamp, normalizeRect, rectToCanvasPixels } from './crop';

describe('crop helpers', () => {
  it('clamps values within bounds', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-2, 0, 10)).toBe(0);
    expect(clamp(20, 0, 10)).toBe(10);
  });

  it('normalizes a rectangle drawn bottom-right to top-left', () => {
    const r = normalizeRect({ x: 100, y: 100, w: -40, h: -30 }, 200, 200);
    expect(r).toEqual({ x: 60, y: 70, w: 40, h: 30 });
  });

  it('clamps rectangle to bounds', () => {
    const r = normalizeRect({ x: -10, y: -5, w: 300, h: 300 }, 200, 150);
    expect(r).toEqual({ x: 0, y: 0, w: 200, h: 150 });
  });

  it('maps CSS rect to canvas pixels using devicePixelRatio', () => {
    expect(rectToCanvasPixels({ x: 10.2, y: 20.4, w: 100.6, h: 50.1 }, 2)).toEqual({
      sx: 20,
      sy: 41,
      sw: 201,
      sh: 100,
    });
  });

  it('handles dpr 1', () => {
    expect(rectToCanvasPixels({ x: 10, y: 20, w: 30, h: 40 }, 1)).toEqual({ sx: 10, sy: 20, sw: 30, sh: 40 });
  });
});
