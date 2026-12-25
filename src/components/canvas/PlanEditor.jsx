import { useEffect, useMemo, useRef } from 'react';
import { Plus, Trash2, RotateCcw, Download, Send, Target } from 'lucide-react';
import { useStoredState } from '../../lib/storage.js';
import { solvePlan2D, parseNum } from '../../lib/lp.js';
import { PLAN_PRESETS } from '../../data/presets.js';
import {
  useElementSize, setupHiDpi, palette, downloadCanvasPng, fmtCoord, fmtValue, roundRect,
} from '../../lib/draw.js';

const LINE_COLORS_LIGHT = ['#1d4ed8', '#0d7a5f', '#be123c', '#6d28d9', '#0f766e', '#b45309', '#0369a1', '#9333ea'];
const LINE_COLORS_DARK = ['#6ec6f0', '#52d19c', '#f48585', '#c4b5fd', '#5eead4', '#f5b942', '#7dd3fc', '#f0abfc'];

function fromPreset(key) {
  const p = PLAN_PRESETS[key] || PLAN_PRESETS['cours-unique'];
  return {
    presetKey: PLAN_PRESETS[key] ? key : 'cours-unique',
    objective: { ...p.objective },
    constraints: p.constraints.map((c) => ({ ...c })),
  };
}

function toNum(v) {
  const n = parseNum(v);
  return Number.isFinite(n) ? n : 0;
}

function niceStep(range) {
  if (range <= 12) return 1;
  if (range <= 26) return 2;
  if (range <= 55) return 5;
  if (range <= 110) return 10;
  if (range <= 240) return 20;
  if (range <= 550) return 50;
  const pow = 10 ** Math.floor(Math.log10(range / 8));
  const norm = (range / 8) / pow;
  return (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10) * pow;
}

function statusInfo(status) {
  if (status === 'optimal') return { label: 'Optimum atteint', color: 'var(--c-good)' };
  if (status === 'optimal-unbounded-region') return { label: 'Optimum atteint (région non bornée)', color: 'var(--c-good)' };
  if (status === 'unbounded') return { label: 'Solution non bornée', color: 'var(--c-bad)' };
  return { label: 'Problème infaisable', color: 'var(--c-bad)' };
}

export default function PlanEditor({ request, onConsumed, onDispatch, theme }) {
  const [plan, setPlan] = useStoredState('canvas-plan', fromPreset('cours-unique'));
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const size = useElementSize(wrapRef, { w: 560, h: 350 });

  const result = useMemo(() => solvePlan2D(plan), [plan]);

  // Preset envoyé depuis un exercice
  useEffect(() => {
    if (request?.tab !== 'plan' || !request.preset) return;
    if (PLAN_PRESETS[request.preset]) {
      setPlan(fromPreset(request.preset));
      onConsumed?.();
    }
  }, [request?.nonce]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { w, h } = size;
    const ctx = setupHiDpi(canvas, w, h);
    const pal = palette();
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    const padL = 44, padR = 18, padT = 18, padB = 34;
    const plotW = Math.max(10, w - padL - padR);
    const plotH = Math.max(10, h - padT - padB);
    const plotRight = padL + plotW;
    const plotBottom = padT + plotH;
    const view = result.view || { xMin: 0, xMax: 10, yMin: 0, yMax: 10 };
    const xMin = view.xMin, xMax = view.xMax, yMin = view.yMin, yMax = view.yMax;
    const X = (x) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
    const Y = (y) => plotBottom - ((y - yMin) / (yMax - yMin)) * plotH;
    const range = Math.max(xMax - xMin, yMax - yMin);
    const step = niceStep(range);

    // --- Grille et graduations ---
    ctx.save();
    ctx.lineWidth = 1;
    ctx.font = '10.5px "JetBrains Mono Variable", ui-monospace, monospace';
    ctx.fillStyle = pal.mut;
    for (let x = Math.ceil(xMin / step) * step; x <= xMax + 1e-9; x += step) {
      const px = X(x);
      ctx.strokeStyle = pal.line;
      ctx.beginPath();
      ctx.moveTo(px, padT);
      ctx.lineTo(px, plotBottom);
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(fmtCoord(x), px, plotBottom + 6);
    }
    for (let y = Math.ceil(yMin / step) * step; y <= yMax + 1e-9; y += step) {
      const py = Y(y);
      ctx.strokeStyle = pal.line;
      ctx.beginPath();
      ctx.moveTo(padL, py);
      ctx.lineTo(plotRight, py);
      ctx.stroke();
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(fmtCoord(y), padL - 7, py);
    }
    ctx.restore();

    // --- Axes ---
    ctx.save();
    ctx.strokeStyle = pal.line2;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(padL, Y(Math.max(yMin, 0)));
    ctx.lineTo(plotRight, Y(Math.max(yMin, 0)));
    ctx.moveTo(X(Math.max(xMin, 0)), padT);
    ctx.lineTo(X(Math.max(xMin, 0)), plotBottom);
    ctx.stroke();
    ctx.fillStyle = pal.mut;
    ctx.font = 'italic 600 12px "Plus Jakarta Sans Variable", sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText('x₁', plotRight - 2, plotBottom - 5);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('x₂', padL + 6, padT + 2);
    ctx.restore();

    const clipPlot = () => {
      ctx.beginPath();
      ctx.rect(padL, padT, plotW, plotH);
      ctx.clip();
    };

    // --- Polygone (ou segment) réalisable ---
    const poly = result.feasiblePolygon || [];
    if (poly.length >= 2) {
      ctx.save();
      clipPlot();
      ctx.beginPath();
      poly.forEach((p, i) => {
        const px = X(p.x), py = Y(p.y);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      if (poly.length >= 3) {
        ctx.closePath();
        ctx.globalAlpha = 0.18;
        ctx.fillStyle = pal.accent;
        ctx.fill();
      }
      ctx.globalAlpha = 0.9;
      ctx.lineWidth = poly.length === 2 ? 3 : 1.8;
      ctx.strokeStyle = pal.accent;
      ctx.stroke();
      ctx.restore();
    }

    // --- Droites frontières des contraintes ---
    const drawImplicitLine = (a, b, c, style) => {
      if (![a, b, c].every(Number.isFinite)) return;
      let p1, p2;
      if (Math.abs(b) > 1e-9) {
        p1 = { x: xMin, y: (c - a * xMin) / b };
        p2 = { x: xMax, y: (c - a * xMax) / b };
      } else if (Math.abs(a) > 1e-9) {
        const x = c / a;
        p1 = { x, y: yMin };
        p2 = { x, y: yMax };
      } else return;
      ctx.save();
      clipPlot();
      ctx.beginPath();
      ctx.moveTo(X(p1.x), Y(p1.y));
      ctx.lineTo(X(p2.x), Y(p2.y));
      ctx.strokeStyle = style.color;
      ctx.lineWidth = style.width ?? 2;
      ctx.setLineDash(style.dash || []);
      ctx.stroke();
      ctx.restore();
    };

    const lineColors = theme === 'tableau' ? LINE_COLORS_DARK : LINE_COLORS_LIGHT;
    plan.constraints.forEach((con, i) => {
      drawImplicitLine(con.a, con.b, con.c, { color: lineColors[i % lineColors.length], width: 2 });
    });

    // --- Droite d'iso-objectif passant par l'optimum ---
    const opt = result.optimum;
    if (opt && Number.isFinite(opt.z)) {
      drawImplicitLine(plan.objective.c1, plan.objective.c2, opt.z, { color: pal.accent2, width: 1.8, dash: [6, 4] });
    }

    // --- Segment optimal (si infinité de solutions) ---
    if (opt?.multiple && opt.segment?.length === 2) {
      const [a, b] = opt.segment;
      ctx.save();
      clipPlot();
      ctx.beginPath();
      ctx.moveTo(X(a.x), Y(a.y));
      ctx.lineTo(X(b.x), Y(b.y));
      ctx.strokeStyle = pal.accent2;
      ctx.lineWidth = 5;
      ctx.globalAlpha = 0.85;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    }

    // --- Sommets du polygone ---
    const isOpt = (v) => opt && Math.abs(v.x - opt.x) < 1e-6 && Math.abs(v.y - opt.y) < 1e-6;
    (result.vertices || []).forEach((v) => {
      const px = X(v.x), py = Y(v.y);
      if (px < padL - 2 || px > plotRight + 2 || py < padT - 2 || py > plotBottom + 2) return;
      ctx.save();
      ctx.beginPath();
      ctx.arc(px, py, isOpt(v) ? 5.5 : 4, 0, Math.PI * 2);
      ctx.fillStyle = isOpt(v) ? pal.accent2 : pal.bg;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = isOpt(v) ? pal.bg : pal.ink2;
      ctx.stroke();
      ctx.restore();
      if (!isOpt(v)) {
        const label = `(${fmtCoord(v.x)} ; ${fmtCoord(v.y)})`;
        ctx.save();
        ctx.font = '600 10px "JetBrains Mono Variable", monospace';
        const tw = ctx.measureText(label).width;
        let lx = px + 7;
        if (lx + tw + 4 > plotRight) lx = px - tw - 11;
        let ly = py - 13;
        if (ly < padT + 2) ly = py + 9;
        roundRect(ctx, lx - 3, ly - 2, tw + 6, 14, 4);
        ctx.fillStyle = pal.bg;
        ctx.globalAlpha = 0.86;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = pal.ink2;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(label, lx, ly);
        ctx.restore();
      }
    });

    // --- Point optimum et étiquette ---
    if (opt && Number.isFinite(opt.x) && Number.isFinite(opt.y)) {
      const px = X(opt.x), py = Y(opt.y);
      if (px >= padL - 2 && px <= plotRight + 2 && py >= padT - 2 && py <= plotBottom + 2) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = pal.accent2;
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = pal.bg;
        ctx.stroke();
        ctx.restore();

        const text = `${opt.multiple ? 'Optimum multiple' : 'Optimum'} (${fmtCoord(opt.x)} ; ${fmtCoord(opt.y)}) — Z = ${fmtCoord(opt.z)}`;
        ctx.save();
        ctx.font = '700 11.5px "Plus Jakarta Sans Variable", sans-serif';
        const tw = ctx.measureText(text).width;
        const bw = tw + 16;
        const bh = 24;
        let bx = px + 12;
        if (bx + bw > w - 6) bx = px - 12 - bw;
        if (bx < 4) bx = 4;
        let by = py - bh - 10;
        if (by < 4) by = py + 12;
        if (by + bh > h - 4) by = h - bh - 4;
        roundRect(ctx, bx, by, bw, bh, 8);
        ctx.fillStyle = pal.bg;
        ctx.globalAlpha = 0.94;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = pal.accent2;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = pal.accent2;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, bx + 8, by + bh / 2 + 0.5);
        ctx.restore();
      }
    }

    // --- Messages pour cas particuliers ---
    if (result.status === 'infeasible' || result.status === 'unbounded') {
      const msg = result.status === 'infeasible'
        ? 'Aucun point réalisable'
        : plan.objective.sense === 'min'
          ? 'Z n’est pas borné inférieurement'
          : 'Z n’est pas borné supérieurement';
      ctx.save();
      ctx.font = '700 14px "Plus Jakarta Sans Variable", sans-serif';
      const tw = ctx.measureText(msg).width;
      const bw = tw + 28, bh = 34;
      const bx = padL + (plotW - bw) / 2, by = padT + (plotH - bh) / 2;
      roundRect(ctx, bx, by, bw, bh, 10);
      ctx.fillStyle = pal.bg;
      ctx.globalAlpha = 0.94;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = pal.bad;
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.fillStyle = pal.bad;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(msg, bx + bw / 2, by + bh / 2 + 0.5);
      ctx.restore();
    }
  }, [plan, result, size, theme]);

  const loadPreset = (key) => setPlan(fromPreset(key));
  const setObjective = (patch) => setPlan((prev) => ({ ...prev, presetKey: 'custom', objective: { ...prev.objective, ...patch } }));
  const updateConstraint = (i, patch) => setPlan((prev) => ({
    ...prev,
    presetKey: 'custom',
    constraints: prev.constraints.map((c, j) => (j === i ? { ...c, ...patch } : c)),
  }));
  const addConstraint = () => setPlan((prev) => ({
    ...prev,
    presetKey: 'custom',
    constraints: [...prev.constraints, { a: 1, b: 1, op: '<=', c: 10 }],
  }));
  const removeConstraint = (i) => setPlan((prev) => ({
    ...prev,
    presetKey: 'custom',
    constraints: prev.constraints.filter((_, j) => j !== i),
  }));

  const sendToSimplex = () => {
    onDispatch({
      target: 'calc',
      tab: 'simplexe',
      custom: {
        sense: plan.objective.sense,
        c: [plan.objective.c1, plan.objective.c2],
        constraints: plan.constraints.map((c) => ({ a: [c.a, c.b], op: c.op, b: c.c })),
      },
    });
  };

  const preset = plan.presetKey !== 'custom' ? PLAN_PRESETS[plan.presetKey] : null;
  const st = statusInfo(result.status);
  const opt = result.optimum;
  const isDegenerateRange = result.status === 'optimal-unbounded-region';

  return (
    <div className="h-full pane-scroll p-3 space-y-3">
      {/* Sélecteur de jeu + actions */}
      <div className="flex items-center gap-2 flex-wrap">
        <select
          className="select flex-1 min-w-[180px]"
          value={plan.presetKey}
          onChange={(e) => { if (e.target.value === 'custom') setPlan((p) => ({ ...p, presetKey: 'custom' })); else loadPreset(e.target.value); }}
          aria-label="Jeu de données du plan 2D"
        >
          <option value="custom">Personnalisé (mes contraintes)</option>
          {Object.entries(PLAN_PRESETS).map(([k, p]) => <option key={k} value={k}>{p.label}</option>)}
        </select>
        <button type="button" className="btn btn-xs" onClick={() => loadPreset(plan.presetKey === 'custom' ? 'cours-unique' : plan.presetKey)} title="Recharger le jeu de données sélectionné">
          <RotateCcw size={12} /> Réinitialiser
        </button>
        <button type="button" className="btn btn-xs" onClick={() => downloadCanvasPng(canvasRef.current, `ro-academy-plan2d-${plan.presetKey}.png`)} title="Télécharger le graphique en PNG">
          <Download size={12} /> PNG
        </button>
      </div>

      {/* Éditeur de fonction objectif */}
      <div className="card p-3 space-y-2.5">
        <div>
          <div className="lbl mb-1.5">Fonction objectif</div>
          <div className="flex flex-wrap items-center gap-1.5">
            <select className="select w-[118px]" value={plan.objective.sense} onChange={(e) => setObjective({ sense: e.target.value })} aria-label="Sens de l’optimisation">
              <option value="max">Maximiser</option>
              <option value="min">Minimiser</option>
            </select>
            <span className="font-mono text-[12.5px] text-ink2">Z =</span>
            <input className="input w-[68px]" type="number" step="any" value={plan.objective.c1} onChange={(e) => setObjective({ c1: toNum(e.target.value) })} aria-label="Coefficient de x1" />
            <span className="font-mono text-[12.5px] text-ink2">x₁ +</span>
            <input className="input w-[68px]" type="number" step="any" value={plan.objective.c2} onChange={(e) => setObjective({ c2: toNum(e.target.value) })} aria-label="Coefficient de x2" />
            <span className="font-mono text-[12.5px] text-ink2">x₂</span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="lbl">Contraintes · x₁ ≥ 0, x₂ ≥ 0 ajoutées automatiquement</span>
            <button type="button" className="btn btn-xs" onClick={addConstraint} disabled={plan.constraints.length >= 8} style={plan.constraints.length >= 8 ? { opacity: 0.5, cursor: 'default' } : undefined}>
              <Plus size={12} /> Contrainte
            </button>
          </div>
          <div className="space-y-1.5">
            {plan.constraints.map((con, i) => (
              <div key={i} className="flex flex-wrap items-center gap-1.5">
                <span className="w-4 text-[10px] font-mono text-mut text-right">{i + 1}.</span>
                <input className="input w-[58px]" type="number" step="any" value={con.a} onChange={(e) => updateConstraint(i, { a: toNum(e.target.value) })} aria-label={`Coefficient de x1 dans la contrainte ${i + 1}`} />
                <span className="font-mono text-[12px] text-ink2">x₁ +</span>
                <input className="input w-[58px]" type="number" step="any" value={con.b} onChange={(e) => updateConstraint(i, { b: toNum(e.target.value) })} aria-label={`Coefficient de x2 dans la contrainte ${i + 1}`} />
                <span className="font-mono text-[12px] text-ink2">x₂</span>
                <select className="select w-[54px] px-1.5" value={con.op} onChange={(e) => updateConstraint(i, { op: e.target.value })} aria-label={`Type de la contrainte ${i + 1}`}>
                  <option value="<=">≤</option>
                  <option value=">=">≥</option>
                </select>
                <input className="input w-[68px]" type="number" step="any" value={con.c} onChange={(e) => updateConstraint(i, { c: toNum(e.target.value) })} aria-label={`Second membre de la contrainte ${i + 1}`} />
                <button type="button" className="icon-btn w-7! h-7!" onClick={() => removeConstraint(i)} disabled={plan.constraints.length <= 1} title="Supprimer cette contrainte" style={plan.constraints.length <= 1 ? { opacity: 0.35, cursor: 'default' } : undefined}>
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
          <p className="text-[10.5px] text-mut mt-2 leading-relaxed">
            Pour une contrainte « ≥ », le solveur trace la droite et colorie le demi-plan supérieur. La droite orange en pointillés est la droite d’iso-objectif passant par l’optimum.
          </p>
        </div>
      </div>

      {/* Canvas */}
      <div ref={wrapRef} className="canvas-wrap" style={{ height: 350 }}>
        <canvas ref={canvasRef} aria-label="Graphique du domaine réalisable en deux dimensions" />
      </div>

      {/* Résultats */}
      <div className="card p-3 space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="chip"
            style={{
              color: st.color,
              borderColor: `color-mix(in srgb, ${st.color} 38%, transparent)`,
              background: `color-mix(in srgb, ${st.color} 10%, transparent)`,
            }}
          >
            <Target size={11} /> {st.label}
          </span>
          {plan.presetKey === 'custom' && <span className="chip">Jeu personnalisé</span>}
        </div>

        {opt && (
          <div className="text-[13px] leading-relaxed" style={{ color: 'var(--c-ink)' }}>
            <span className="font-bold" style={{ color: 'var(--c-accent2)' }}>Optimum :</span>{' '}
            <span className="font-mono">x₁ = {fmtValue(opt.x)}, x₂ = {fmtValue(opt.y)}</span>,{' '}
            <span className="font-mono font-bold">Z = {fmtValue(opt.z)}</span>
            {isDegenerateRange && <span className="text-[11.5px] text-mut"> (la région réalisable n’est pas bornée, mais l’optimum est fini)</span>}
            {opt.multiple && opt.segment?.length === 2 && (
              <div className="text-[12px] text-ink2 mt-1">
                Infinité de solutions optimales : tout le segment entre{' '}
                <span className="font-mono">({fmtCoord(opt.segment[0].x)} ; {fmtCoord(opt.segment[0].y)})</span> et{' '}
                <span className="font-mono">({fmtCoord(opt.segment[1].x)} ; {fmtCoord(opt.segment[1].y)})</span> est optimal.
              </div>
            )}
          </div>
        )}
        {result.status === 'infeasible' && (
          <p className="text-[12.5px] text-ink2 leading-relaxed">
            Aucun point du quadrant positif ne vérifie simultanément toutes les contraintes : le programme linéaire n’admet pas de solution réalisable.
          </p>
        )}
        {result.status === 'unbounded' && (
          <p className="text-[12.5px] text-ink2 leading-relaxed">
            La région réalisable est non bornée dans la direction d’amélioration de Z : la fonction objectif peut {plan.objective.sense === 'min' ? 'décroître' : 'croître'} indéfiniment.
          </p>
        )}

        {result.vertices?.length > 0 && (
          <div>
            <div className="lbl mb-1.5">Sommets du domaine réalisable</div>
            <div className="overflow-x-auto rounded-lg border border-line">
              <table className="tbl">
                <thead>
                  <tr><th>Sommet</th><th>x₁</th><th>x₂</th><th>Z</th></tr>
                </thead>
                <tbody>
                  {result.vertices.map((v, i) => {
                    const hot = opt && Math.abs(v.x - opt.x) < 1e-6 && Math.abs(v.y - opt.y) < 1e-6;
                    return (
                      <tr key={i} className={hot ? 'is-pivot' : ''}>
                        <td>Point {i + 1}{hot ? ' (optimum)' : ''}</td>
                        <td>{fmtCoord(v.x)}</td>
                        <td>{fmtCoord(v.y)}</td>
                        <td>{fmtCoord(v.z)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {preset?.note && (
          <p className="text-[11.5px] text-mut leading-relaxed border-t border-line pt-2">{preset.note}</p>
        )}

        <div className="flex flex-wrap gap-2 pt-1">
          <button type="button" className="btn btn-primary btn-xs" onClick={sendToSimplex} title="Envoyer ce programme linéaire au calculateur de simplexe">
            <Send size={12} /> Envoyer au simplexe
          </button>
          <span className="text-[10.5px] text-mut self-center">
            Les variables x₁ et x₂ sont envoyées comme variables de décision (max ou min).
          </span>
        </div>
      </div>
    </div>
  );
}
