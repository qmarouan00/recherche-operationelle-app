import { useEffect, useRef, useState } from 'react';
import { Pencil, Minus, Square, Eraser, Undo2, Trash2, Download, Palette } from 'lucide-react';
import { useStoredState } from '../../lib/storage.js';
import { useElementSize, setupHiDpi, palette, downloadCanvasPng } from '../../lib/draw.js';

const TOOLS = [
  { id: 'pen', label: 'Stylo', icon: Pencil },
  { id: 'line', label: 'Ligne', icon: Minus },
  { id: 'rect', label: 'Rectangle', icon: Square },
  { id: 'eraser', label: 'Gomme (efface un trait)', icon: Eraser },
];
const COLORS = ['#2dd4bf', '#60a5fa', '#fbbf24', '#fb7185', '#a78bfa', '#94a3b8', '#34d399'];

function normRect(s) {
  return { x: Math.min(s.x1, s.x2), y: Math.min(s.y1, s.y2), w: Math.abs(s.x2 - s.x1), h: Math.abs(s.y2 - s.y1) };
}
function distToSegment(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  if (len2 < 1e-9) return Math.hypot(p.x - a.x, p.y - a.y);
  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}
function hitShape(shape, p, radius = 10) {
  if (shape.type === 'pen') {
    for (let i = 0; i < shape.points.length - 1; i++) {
      if (distToSegment(p, shape.points[i], shape.points[i + 1]) <= radius + shape.width / 2) return true;
    }
    return false;
  }
  if (shape.type === 'line') {
    return distToSegment(p, { x: shape.x1, y: shape.y1 }, { x: shape.x2, y: shape.y2 }) <= radius + shape.width / 2;
  }
  if (shape.type === 'rect') {
    const r = normRect(shape);
    return p.x >= r.x - radius && p.x <= r.x + r.w + radius && p.y >= r.y - radius && p.y <= r.y + r.h + radius;
  }
  return false;
}

function drawShape(ctx, s) {
  ctx.save();
  ctx.strokeStyle = s.color;
  ctx.lineWidth = s.width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (s.type === 'pen') {
    ctx.beginPath();
    s.points.forEach((pt, i) => { if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y); });
    ctx.stroke();
  } else if (s.type === 'line') {
    ctx.beginPath();
    ctx.moveTo(s.x1, s.y1);
    ctx.lineTo(s.x2, s.y2);
    ctx.stroke();
  } else if (s.type === 'rect') {
    const r = normRect(s);
    ctx.strokeRect(r.x, r.y, r.w, r.h);
  }
  ctx.restore();
}

export default function SketchEditor({ theme }) {
  const [sketch, setSketch] = useStoredState('canvas-sketch', { shapes: [], color: '#2dd4bf', width: 3 });
  const [tool, setTool] = useState('pen');
  const [draft, setDraft] = useState(null);
  const draftRef = useRef(null);
  const dragRef = useRef(null);
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const size = useElementSize(wrapRef, { w: 560, h: 380 });

  const shapes = Array.isArray(sketch?.shapes) ? sketch.shapes : [];
  const color = sketch?.color || '#2dd4bf';
  const width = Number.isFinite(sketch?.width) ? sketch.width : 3;

  const setDraftBoth = (next) => { draftRef.current = next; setDraft(next); };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { w, h } = size;
    const ctx = setupHiDpi(canvas, w, h);
    const pal = palette();
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    // Trame de points
    ctx.save();
    ctx.fillStyle = pal.line2;
    ctx.globalAlpha = 0.55;
    for (let x = 16; x < w; x += 22) {
      for (let y = 16; y < h; y += 22) {
        ctx.beginPath();
        ctx.arc(x, y, 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    shapes.forEach((s) => drawShape(ctx, s));
    if (draft) drawShape(ctx, draft);

    if (!shapes.length && !draft) {
      ctx.save();
      ctx.fillStyle = pal.mut;
      ctx.font = '600 13px "Plus Jakarta Sans Variable", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Zone de croquis libre : dessinez une région, un arbre, un schéma…', w / 2, h / 2);
      ctx.restore();
    }
  }, [shapes, draft, size, theme]);

  const getPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: Math.round((e.clientX - rect.left) * 10) / 10, y: Math.round((e.clientY - rect.top) * 10) / 10 };
  };

  const eraseAt = (pt) => {
    setSketch((prev) => ({
      ...(prev || {}),
      shapes: (prev?.shapes || []).filter((s) => !hitShape(s, pt, 10)),
    }));
  };

  const onPointerDown = (e) => {
    const pt = getPos(e);
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    if (tool === 'eraser') {
      dragRef.current = { mode: 'erase' };
      eraseAt(pt);
      return;
    }
    dragRef.current = { mode: 'draw' };
    if (tool === 'pen') {
      setDraftBoth({ type: 'pen', color, width, points: [pt, { x: pt.x + 0.01, y: pt.y }] });
    } else if (tool === 'line') {
      setDraftBoth({ type: 'line', color, width, x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y });
    } else if (tool === 'rect') {
      setDraftBoth({ type: 'rect', color, width, x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y });
    }
  };

  const onPointerMove = (e) => {
    const drag = dragRef.current;
    if (!drag) return;
    const pt = getPos(e);
    if (drag.mode === 'erase') {
      eraseAt(pt);
      return;
    }
    const cur = draftRef.current;
    if (!cur) return;
    if (cur.type === 'pen') {
      const last = cur.points[cur.points.length - 1];
      if (Math.hypot(pt.x - last.x, pt.y - last.y) < 1.5) return;
      setDraftBoth({ ...cur, points: [...cur.points, pt] });
    } else {
      setDraftBoth({ ...cur, x2: pt.x, y2: pt.y });
    }
  };

  const onPointerUp = (e) => {
    const drag = dragRef.current;
    dragRef.current = null;
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    if (!drag || drag.mode !== 'draw') return;
    const s = draftRef.current;
    setDraftBoth(null);
    if (!s) return;
    let valid = false;
    if (s.type === 'pen') {
      valid = s.points.length > 2 && s.points.some((pt) => Math.hypot(pt.x - s.points[0].x, pt.y - s.points[0].y) > 2.5);
    } else if (s.type === 'line') {
      valid = Math.hypot(s.x2 - s.x1, s.y2 - s.y1) > 4;
    } else if (s.type === 'rect') {
      valid = Math.abs(s.x2 - s.x1) > 4 && Math.abs(s.y2 - s.y1) > 4;
    }
    if (valid) {
      setSketch((prev) => ({ ...(prev || {}), shapes: [...(prev?.shapes || []), s] }));
    }
  };

  const undo = () => setSketch((prev) => ({ ...(prev || {}), shapes: (prev?.shapes || []).slice(0, -1) }));
  const clearAll = () => {
    if (!shapes.length) return;
    if (window.confirm('Effacer tout le croquis ? Cette action est définitive.')) {
      setSketch((prev) => ({ ...(prev || {}), shapes: [] }));
    }
  };

  return (
    <div className="h-full pane-scroll p-3 space-y-3">
      <div className="card p-3 space-y-2.5">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="lbl mr-1">Outil</span>
          {TOOLS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                className={`tool-btn ${tool === t.id ? 'is-active' : ''}`}
                onClick={() => setTool(t.id)}
                title={t.label}
                aria-label={t.label}
                aria-pressed={tool === t.id}
              >
                <Icon size={15} />
              </button>
            );
          })}
          <span className="ml-auto flex items-center gap-1.5 text-[11px] text-mut">
            <span className="font-mono">{shapes.length} trait{shapes.length > 1 ? 's' : ''}</span>
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="lbl mr-1 flex items-center gap-1"><Palette size={12} /> Couleur</span>
          <div className="flex items-center gap-1.5">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setSketch((prev) => ({ ...(prev || {}), color: c }))}
                className="w-5 h-5 rounded-full transition-transform hover:scale-110"
                style={{
                  background: c,
                  border: color === c ? '2px solid var(--c-ink)' : '2px solid transparent',
                  boxShadow: color === c ? '0 0 0 2px var(--c-panel), 0 0 0 3.5px var(--c-accent)' : 'inset 0 0 0 1px rgba(0,0,0,0.2)',
                }}
                title={`Couleur ${c}`}
                aria-label={`Choisir la couleur ${c}`}
              />
            ))}
          </div>
          <label className="flex items-center gap-1.5 ml-1 text-[11px] text-mut" title="Épaisseur du trait">
            <span>Trait</span>
            <input
              type="range"
              min="1"
              max="10"
              step="1"
              value={width}
              onChange={(e) => setSketch((prev) => ({ ...(prev || {}), width: Number(e.target.value) }))}
              className="w-20"
              style={{ accentColor: 'var(--c-accent)' }}
            />
            <span className="font-mono text-ink2 w-6">{width}px</span>
          </label>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button type="button" className="btn btn-xs" onClick={undo} disabled={!shapes.length} style={!shapes.length ? { opacity: 0.45, cursor: 'default' } : undefined}>
            <Undo2 size={12} /> Annuler
          </button>
          <button type="button" className="btn btn-xs btn-ghost" onClick={clearAll} disabled={!shapes.length} style={!shapes.length ? { opacity: 0.45, cursor: 'default' } : undefined}>
            <Trash2 size={12} /> Tout effacer
          </button>
          <button type="button" className="btn btn-xs ml-auto" onClick={() => downloadCanvasPng(canvasRef.current, 'ro-academy-croquis.png')}>
            <Download size={12} /> Exporter PNG
          </button>
        </div>
      </div>

      <div ref={wrapRef} className="canvas-wrap" style={{ height: 380, cursor: tool === 'eraser' ? 'cell' : 'crosshair' }}>
        <canvas
          ref={canvasRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          aria-label="Zone de croquis libre"
        />
      </div>

      <div className="card p-3 text-[11.5px] text-mut leading-relaxed">
        <span className="font-semibold text-ink2">Croquis Libre :</span> dessinez à main levée (stylo), tracez une droite, un rectangle, ou gommez un trait déjà dessiné en passant dessus. Le croquis est enregistré automatiquement dans ce navigateur. Utilisez « Exporter PNG » pour le conserver dans vos notes.
      </div>
    </div>
  );
}
