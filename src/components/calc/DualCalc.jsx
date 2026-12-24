import { useEffect, useMemo } from 'react';
import {
  Plus, Trash2, RotateCcw, ArrowRight, Send, Lightbulb, AlertTriangle, Scale, Info,
} from 'lucide-react';
import { useStoredState } from '../../lib/storage.js';
import { DUAL_PRESETS } from '../../data/presets.js';
import { buildDual, parseNum } from '../../lib/lp.js';
import { tex } from '../../lib/math.js';
import { MAX_VARS, MAX_CONS, toStr, texSum, texNumber } from './shared.jsx';

function fromPreset(key) {
  const entry = DUAL_PRESETS[key] || DUAL_PRESETS['cours-bornes'];
  const p = entry.primal;
  return {
    presetKey: DUAL_PRESETS[key] ? key : 'cours-bornes',
    sense: p.sense === 'min' ? 'min' : 'max',
    c: p.c.map(toStr),
    constraints: p.constraints.map((con) => ({
      a: con.a.map(toStr), op: con.op, b: toStr(con.b),
    })),
    signs: p.signs.map((s) => (['>=', '<=', 'free'].includes(s) ? s : '>=')),
  };
}

function safeState(raw) {
  if (!raw || !Array.isArray(raw.c) || !raw.c.length || !Array.isArray(raw.constraints) || !raw.constraints.length) {
    return fromPreset('cours-bornes');
  }
  const n = raw.c.length;
  return {
    presetKey: raw.presetKey || 'custom',
    sense: raw.sense === 'min' ? 'min' : 'max',
    c: raw.c.map(toStr),
    constraints: raw.constraints.map((con) => ({
      a: Array.from({ length: n }, (_, j) => toStr(con.a?.[j] ?? 0)),
      op: ['<=', '>=', '='].includes(con.op) ? con.op : '<=',
      b: toStr(con.b),
    })),
    signs: Array.from({ length: n }, (_, j) => (['>=', '<=', 'free'].includes(raw.signs?.[j]) ? raw.signs[j] : '>=')),
  };
}

const OP_TEX = { '<=': '\\le', '>=': '\\ge', '=': '=' };

function domainsTex(names, signs) {
  if (signs.every((s) => s === '>=')) return `${names.join(', ')} \\ge 0`;
  if (signs.every((s) => s === '<=')) return `${names.join(', ')} \\le 0`;
  return names.map((name, j) => {
    if (signs[j] === '>=') return `${name} \\ge 0`;
    if (signs[j] === '<=') return `${name} \\le 0`;
    return `${name}\\ \\text{libre}`;
  }).join(',\\; ');
}

function primalLatex(p) {
  const lines = [];
  lines.push(`&(\\mathcal{P})\\quad \\text{${p.sense === 'min' ? 'Min' : 'Max'}}\\quad Z = ${texSum(p.c, 'x')} \\\\`);
  lines.push('&\\text{s.c.} \\\\');
  p.constraints.forEach((con) => {
    lines.push(`&\\quad ${texSum(con.a, 'x')} ${OP_TEX[con.op] || '\\le'} ${texNumber(con.b)} \\\\`);
  });
  lines.push(`&\\quad ${domainsTex(p.c.map((_, j) => `x_{${j + 1}}`), p.signs)}`);
  return `\\begin{aligned}${lines.join('')}\\end{aligned}`;
}

function dualLatex(d) {
  const m = d.c.length;
  const yNames = Array.from({ length: m }, (_, i) => `y_{${i + 1}}`);
  const lines = [];
  lines.push(`&(\\mathcal{D})\\quad \\text{${d.sense === 'min' ? 'Min' : 'Max'}}\\quad W = ${texSum(d.c, 'y')} \\\\`);
  lines.push('&\\text{s.c.} \\\\');
  d.constraints.forEach((con) => {
    lines.push(`&\\quad ${texSum(con.a, 'y')} ${OP_TEX[con.op] || '\\ge'} ${texNumber(con.b)} \\\\`);
  });
  lines.push(`&\\quad ${domainsTex(yNames, d.signs)}`);
  return `\\begin{aligned}${lines.join('')}\\end{aligned}`;
}

export default function DualCalc({ request, onConsumed, onDispatch }) {
  const [raw, setRaw] = useStoredState('dual-input', fromPreset('cours-bornes'));
  const state = useMemo(() => safeState(raw), [raw]);

  useEffect(() => {
    if (!request || request.tab !== 'dual') return;
    if (request.preset && DUAL_PRESETS[request.preset]) setRaw(fromPreset(request.preset));
    onConsumed?.();
  }, [request?.nonce]); // eslint-disable-line react-hooks/exhaustive-deps

  const parsed = useMemo(() => {
    const errors = [];
    const c = state.c.map(parseNum);
    const constraints = state.constraints.map((con) => ({
      a: con.a.map(parseNum),
      op: con.op,
      b: parseNum(con.b),
    }));
    if (c.some((v) => !Number.isFinite(v))) errors.push('Coefficient objectif invalide (entier, décimal ou fraction attendu).');
    constraints.forEach((con, i) => {
      if (con.a.some((v) => !Number.isFinite(v)) || !Number.isFinite(con.b)) {
        errors.push(`Contrainte ${i + 1} : coefficients ou second membre invalides.`);
      }
    });
    return {
      errors,
      primal: { sense: state.sense, c, constraints, signs: state.signs.slice() },
    };
  }, [state]);

  const dual = useMemo(() => (parsed.errors.length ? null : buildDual(parsed.primal)), [parsed]);
  const sendable = !!dual && dual.signs.every((s) => s === '>=');

  const commit = (next) => setRaw({ ...next, presetKey: 'custom' });
  const loadPreset = (key) => setRaw(fromPreset(key));
  const n = state.c.length;
  const m = state.constraints.length;

  const setSense = (sense) => commit({ ...state, sense });
  const setC = (j, value) => commit({ ...state, c: state.c.map((v, k) => (k === j ? value : v)) });
  const setSign = (j, sign) => commit({ ...state, signs: state.signs.map((v, k) => (k === j ? sign : v)) });
  const setA = (i, j, value) => commit({
    ...state,
    constraints: state.constraints.map((con, k) => (
      k === i ? { ...con, a: con.a.map((v, l) => (l === j ? value : v)) } : con
    )),
  });
  const setOp = (i, op) => commit({
    ...state,
    constraints: state.constraints.map((con, k) => (k === i ? { ...con, op } : con)),
  });
  const setB = (i, value) => commit({
    ...state,
    constraints: state.constraints.map((con, k) => (k === i ? { ...con, b: value } : con)),
  });

  const addVar = () => {
    if (n >= MAX_VARS) return;
    commit({
      ...state,
      c: [...state.c, '0'],
      signs: [...state.signs, '>='],
      constraints: state.constraints.map((con) => ({ ...con, a: [...con.a, '0'] })),
    });
  };
  const removeVar = (j) => {
    if (n <= 1) return;
    commit({
      ...state,
      c: state.c.filter((_, k) => k !== j),
      signs: state.signs.filter((_, k) => k !== j),
      constraints: state.constraints.map((con) => ({ ...con, a: con.a.filter((_, k) => k !== j) })),
    });
  };
  const addConstraint = () => {
    if (m >= MAX_CONS) return;
    commit({
      ...state,
      constraints: [
        ...state.constraints,
        { a: state.c.map(() => '0'), op: state.sense === 'min' ? '>=' : '<=', b: '0' },
      ],
    });
  };
  const removeConstraint = (i) => {
    if (m <= 1) return;
    commit({ ...state, constraints: state.constraints.filter((_, k) => k !== i) });
  };

  const sendDual = () => {
    if (!sendable || !dual || !onDispatch) return;
    const rename = {};
    dual.c.forEach((_, i) => { rename[`x${i + 1}`] = `y${i + 1}`; });
    onDispatch({
      target: 'calc',
      tab: 'simplexe',
      custom: {
        sense: dual.sense,
        c: dual.c,
        constraints: dual.constraints.map((con) => ({ a: con.a, op: con.op, b: con.b })),
        rename,
      },
    });
  };

  const preset = state.presetKey !== 'custom' ? DUAL_PRESETS[state.presetKey] : null;

  return (
    <div className="h-full pane-scroll p-3 space-y-3">
      <div className="flex items-center gap-2 flex-wrap">
        <select
          className="select flex-1 min-w-[190px]"
          value={state.presetKey}
          onChange={(e) => {
            if (e.target.value === 'custom') setRaw({ ...state, presetKey: 'custom' });
            else loadPreset(e.target.value);
          }}
          aria-label="Jeu de données du calculateur de dualité"
        >
          <option value="custom">Personnalisé (mon primal)</option>
          {Object.entries(DUAL_PRESETS).map(([key, p]) => (
            <option key={key} value={key}>{p.label}</option>
          ))}
        </select>
        <button
          type="button"
          className="btn btn-xs"
          onClick={() => loadPreset(state.presetKey === 'custom' ? 'cours-bornes' : state.presetKey)}
          title="Recharger le primal sélectionné (ou l’exemple du cours)"
        >
          <RotateCcw size={12} /> Réinitialiser
        </button>
      </div>

      {preset && (
        <div className="text-[11px] text-mut flex items-start gap-1.5">
          <Lightbulb size={13} className="shrink-0 mt-0.5" style={{ color: 'var(--c-accent)' }} />
          <span><span className="font-semibold text-ink2">{preset.source}</span> — primal de référence. Toute modification passe le jeu en « Personnalisé ».</span>
        </div>
      )}

      {/* Éditeur du primal */}
      <div className="card p-3 space-y-3">
        <div className="lbl">Primal (P) — données modifiables</div>

        <div className="flex flex-wrap items-center gap-1.5">
          <select
            className="select w-[112px]"
            value={state.sense}
            onChange={(e) => setSense(e.target.value)}
            aria-label="Sens d’optimisation du primal"
          >
            <option value="max">Maximiser</option>
            <option value="min">Minimiser</option>
          </select>
          <span className="font-mono text-[12.5px] text-ink2">Z =</span>
          {state.c.map((v, j) => (
            <span key={j} className="inline-flex items-center gap-1">
              {j > 0 && <span className="font-mono text-[12px] text-mut">+</span>}
              <input
                className="mini-input w-[52px] text-center"
                inputMode="decimal"
                value={v}
                onChange={(e) => setC(j, e.target.value)}
                aria-label={`Coefficient de x${j + 1} dans l’objectif`}
                title="Entier, décimal ou fraction"
              />
              <span className="font-mono text-[12px] text-ink2">x<sub>{j + 1}</sub></span>
              <select
                className="mini-input w-[66px] px-1"
                value={state.signs[j]}
                onChange={(e) => setSign(j, e.target.value)}
                aria-label={`Domaine de x${j + 1}`}
                title="Domaine de la variable primale"
              >
                <option value=">=">≥ 0</option>
                <option value="<=">≤ 0</option>
                <option value="free">libre</option>
              </select>
              <button
                type="button"
                className="icon-btn w-6! h-6!"
                onClick={() => removeVar(j)}
                disabled={n <= 1}
                title={n <= 1 ? 'Au moins une variable est nécessaire' : `Supprimer x${j + 1}`}
                aria-label={`Supprimer la variable x${j + 1}`}
                style={n <= 1 ? { opacity: 0.3, cursor: 'default' } : undefined}
              >
                <Trash2 size={12} />
              </button>
            </span>
          ))}
          <button
            type="button"
            className="btn btn-xs"
            onClick={addVar}
            disabled={n >= MAX_VARS}
            title="Ajouter une variable primale"
            style={n >= MAX_VARS ? { opacity: 0.45, cursor: 'default' } : undefined}
          >
            <Plus size={12} /> Variable
          </button>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="lbl">Contraintes du primal</span>
            <button
              type="button"
              className="btn btn-xs"
              onClick={addConstraint}
              disabled={m >= MAX_CONS}
              title="Ajouter une contrainte primale"
              style={m >= MAX_CONS ? { opacity: 0.45, cursor: 'default' } : undefined}
            >
              <Plus size={12} /> Contrainte
            </button>
          </div>
          <div className="space-y-1.5">
            {state.constraints.map((con, i) => (
              <div key={i} className="flex flex-wrap items-center gap-1.5 rounded-lg border border-line p-1.5">
                <span className="font-mono text-[10.5px] text-mut w-4 text-right">{i + 1}.</span>
                {con.a.map((v, j) => (
                  <span key={j} className="inline-flex items-center gap-1">
                    {j > 0 && <span className="font-mono text-[11px] text-mut">+</span>}
                    <input
                      className="mini-input w-[48px] text-center"
                      inputMode="decimal"
                      value={v}
                      onChange={(e) => setA(i, j, e.target.value)}
                      aria-label={`Coefficient de x${j + 1} dans la contrainte ${i + 1}`}
                      title="Entier, décimal ou fraction"
                    />
                    <span className="font-mono text-[11.5px] text-ink2">x<sub>{j + 1}</sub></span>
                  </span>
                ))}
                <select
                  className="select h-7 w-[58px] px-1 text-[12px]"
                  value={con.op}
                  onChange={(e) => setOp(i, e.target.value)}
                  aria-label={`Type de la contrainte primale ${i + 1}`}
                >
                  <option value="<=">≤</option>
                  <option value=">=">≥</option>
                  <option value="=">=</option>
                </select>
                <input
                  className="mini-input w-[58px] text-center"
                  inputMode="decimal"
                  value={con.b}
                  onChange={(e) => setB(i, e.target.value)}
                  aria-label={`Second membre de la contrainte primale ${i + 1}`}
                  title="Second membre (entier, décimal ou fraction)"
                />
                <button
                  type="button"
                  className="icon-btn w-6! h-6!"
                  onClick={() => removeConstraint(i)}
                  disabled={m <= 1}
                  title={m <= 1 ? 'Au moins une contrainte est nécessaire' : 'Supprimer cette contrainte'}
                  aria-label={`Supprimer la contrainte primale ${i + 1}`}
                  style={m <= 1 ? { opacity: 0.3, cursor: 'default' } : undefined}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {parsed.errors.length > 0 && (
          <div
            className="rounded-lg border p-2.5 text-[12px] flex items-start gap-2"
            style={{ borderColor: 'color-mix(in srgb, var(--c-bad) 40%, transparent)', background: 'color-mix(in srgb, var(--c-bad) 8%, transparent)', color: 'var(--c-bad)' }}
          >
            <AlertTriangle size={14} className="shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              {parsed.errors.map((msg, i) => <div key={i}>{msg}</div>)}
            </div>
          </div>
        )}
      </div>

      {/* Modèles primal / dual */}
      {dual && (
        <>
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.07em] text-mut">
            <Scale size={13} style={{ color: 'var(--c-accent)' }} />
            <span>Primal</span>
            <ArrowRight size={13} />
            <span>Dual</span>
          </div>

          <div className="space-y-2.5">
            <div className="card p-3 space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="lbl">Primal (P)</div>
                <span className="chip">{state.sense === 'min' ? 'Minimisation' : 'Maximisation'} · {n} variable{n > 1 ? 's' : ''} · {m} contrainte{m > 1 ? 's' : ''}</span>
              </div>
              <div className="overflow-x-auto">
                <div
                  className="formula-box text-[13px]"
                  dangerouslySetInnerHTML={{ __html: tex(primalLatex(parsed.primal), true) }}
                />
              </div>
            </div>

            <div className="card p-3 space-y-2" style={{ borderColor: 'color-mix(in srgb, var(--c-accent) 35%, transparent)' }}>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="lbl" style={{ color: 'var(--c-accent)' }}>Dual (D)</div>
                <span className="chip chip-accent">{dual.sense === 'min' ? 'Minimisation' : 'Maximisation'} · {m} variable{m > 1 ? 's' : ''} · {n} contrainte{n > 1 ? 's' : ''}</span>
              </div>
              <div className="overflow-x-auto">
                <div
                  className="formula-box text-[13px]"
                  dangerouslySetInnerHTML={{ __html: tex(dualLatex(dual), true) }}
                />
              </div>
            </div>
          </div>

          {/* Règles & envoi au simplexe */}
          <div className="card p-3 space-y-2.5">
            <div className="lbl flex items-center gap-1.5"><Info size={13} style={{ color: 'var(--c-accent)' }} /> Règles de construction (RO_05)</div>
            <ul className="text-[11.5px] text-ink2 leading-relaxed space-y-1 list-disc pl-4">
              <li>Chaque contrainte primale <span className="font-mono">i</span> devient une variable duale <span className="font-mono">y<sub>i</sub></span> ; son second membre <span className="font-mono">b<sub>i</sub></span> devient le coefficient objectif dual.</li>
              <li>Chaque variable primale <span className="font-mono">j</span> devient une contrainte duale <span className="font-mono">j</span> (les coefficients sont les colonnes de <span className="font-mono">A</span>) ; son coefficient objectif <span className="font-mono">c<sub>j</sub></span> devient le second membre dual.</li>
              <li>Le sens s’inverse : un primal <span className="font-mono">Max</span> donne un dual <span className="font-mono">Min</span>, et réciproquement.</li>
              <li>Primal MAX : contrainte <span className="font-mono">≤</span> → <span className="font-mono">y<sub>i</sub> ≥ 0</span>, contrainte <span className="font-mono">≥</span> → <span className="font-mono">y<sub>i</sub> ≤ 0</span>, contrainte <span className="font-mono">=</span> → <span className="font-mono">y<sub>i</sub></span> libre. Primal MIN : contrainte <span className="font-mono">≥</span> → <span className="font-mono">y<sub>i</sub> ≥ 0</span>, <span className="font-mono">≤</span> → <span className="font-mono">y<sub>i</sub> ≤ 0</span>, <span className="font-mono">=</span> → libre.</li>
              <li>Variable primale <span className="font-mono">x<sub>j</sub> ≥ 0</span> → contrainte duale <span className="font-mono">≥</span> (primal MAX) ou <span className="font-mono">≤</span> (primal MIN) ; <span className="font-mono">x<sub>j</sub> ≤ 0</span> → sens opposé ; variable libre → contrainte duale d’égalité.</li>
            </ul>

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <button
                type="button"
                className={`btn btn-xs ${sendable ? 'btn-primary' : ''}`}
                onClick={sendDual}
                disabled={!sendable}
                title={sendable ? 'Charger ce dual dans le calculateur Simplexe' : 'Le dual comporte une variable ≤ 0 ou libre'}
                style={!sendable ? { opacity: 0.5, cursor: 'not-allowed' } : undefined}
              >
                <Send size={12} /> Envoyer le dual au simplexe
              </button>
              {!sendable && (
                <span className="text-[11px] text-mut leading-snug flex-1 min-w-[180px]">
                  Le solveur Simplexe n’accepte que des variables <span className="font-mono">≥ 0</span>. Ce dual comporte une variable <span className="font-mono">y<sub>i</sub> ≤ 0</span> ou libre : transformez d’abord ces variables (changement de variable) pour l’envoyer au simplexe.
                </span>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
