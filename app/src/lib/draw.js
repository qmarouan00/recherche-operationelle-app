import { useEffect, useState } from 'react';

/** Observe la taille CSS d'un conteneur (pour redimensionner les canvas HiDPI). */
export function useElementSize(ref, fallback = { w: 520, h: 340 }) {
  const [size, setSize] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const update = () => {
      const r = el.getBoundingClientRect();
      const w = Math.max(240, Math.round(r.width));
      const h = Math.max(200, Math.round(r.height));
      setSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener('resize', update);
    return () => { ro.disconnect(); window.removeEventListener('resize', update); };
  }, [ref]);
  return size;
}

/** Prépare un canvas HiDPI et renvoie le contexte mis à l'échelle en pixels CSS. */
export function setupHiDpi(canvas, w, h) {
  const dpr = Math.min(2.5, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

/** Lit les couleurs du thème courant depuis les variables CSS. */
export function palette() {
  const cs = getComputedStyle(document.documentElement);
  const read = (name, fallback) => cs.getPropertyValue(name).trim() || fallback;
  return {
    bg: read('--c-panel', '#101a24'),
    bg2: read('--c-panel2', '#14212d'),
    ink: read('--c-ink', '#e9f1f7'),
    ink2: read('--c-ink2', '#bdcbd8'),
    mut: read('--c-mut', '#8399ab'),
    line: read('--c-line', 'rgba(148,180,200,0.13)'),
    line2: read('--c-line2', 'rgba(148,180,200,0.26)'),
    accent: read('--c-accent', '#2dd4bf'),
    accent2: read('--c-accent2', '#fbbf24'),
    good: read('--c-good', '#34d399'),
    bad: read('--c-bad', '#fb7185'),
  };
}

export function downloadCanvasPng(canvas, filename) {
  if (!canvas) return;
  try {
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  } catch {
    /* ignore */
  }
}

export function fmtCoord(v) {
  if (!Number.isFinite(v)) return '—';
  const r = Math.round(v * 100) / 100;
  return String(r).replace('-', '−').replace('.', ',');
}

export function fmtValue(v) {
  if (!Number.isFinite(v)) return '—';
  const r = Math.round(v * 10000) / 10000;
  return String(r).replace('-', '−').replace('.', ',');
}

/** Coins arrondis pour les étiquettes dessinées sur canvas. */
export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/** Dessine une étiquette avec fond (pour les poids et coordonnées). */
export function drawPill(ctx, text, x, y, opts = {}) {
  const { bg = '#101a24', fg = '#e9f1f7', border = 'rgba(148,180,200,0.3)', font = '600 11px "JetBrains Mono Variable", monospace', padX = 5, padY = 2, align = 'center' } = opts;
  ctx.save();
  ctx.font = font;
  const metrics = ctx.measureText(text);
  const tw = metrics.width;
  const th = 12;
  const w = tw + padX * 2;
  const h = th + padY * 2;
  let left = x - w / 2;
  if (align === 'left') left = x;
  if (align === 'right') left = x - w;
  const top = y - h / 2;
  roundRect(ctx, left, top, w, h, 5);
  ctx.fillStyle = bg;
  ctx.fill();
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, left + w / 2, top + h / 2 + 0.5);
  ctx.restore();
  return { x: left, y: top, w, h };
}
