import { useEffect, useMemo } from 'react';
import {
  Plus, Trash2, RotateCcw, CheckCircle2, XCircle, AlertTriangle, Lightbulb, Info, ArrowLeftRight,
} from 'lucide-react';
import { useStoredState } from '../../lib/storage.js';
import { COMP_PRESETS } from '../../data/presets.js';
import { checkComplementarity, parseNum, fmtNum, fmtFrac } from '../../lib/lp.js';
import { MAX_VARS, MAX_CONS, toStr } from './shared.jsx';

function toNumStr(v) {
  if (typeof v === 'number' && Number.isFinite(v)) {
    return Number.isInteger(v) ? String(v) : fmtFrac(v);
  }
  return toStr(v);
}

function fromPreset(key) {
  const entry = COMP_PRESETS[key] || COMP_PRESETS['ro05-ex'];
  const p = entry.primal || entry;
  // Les presets d'écarts sont à plat : { sense, c, constraints, x, y, note }
  return {
    presetKey: COMP_PRESETS[key] ? key : 'ro05-ex',
    sense: p.sense === 'min' ? 'min' : 'max',
    c: p.c.map(toStr),
    constraints: p.constraints.map((con) => ({ a: con.a.map(toStr), b: toStr(con.b) })),
    x: p.x.map(toNumStr),
    y: p.y.map(toNumStr),
    note: entry.note || '',
  };
}

function safeState(raw) {
  if (!raw || !Array.isArray(raw.c) || !raw.c.length || !Array.isArray(raw.constraints) || !raw.constraints.length) {
    return fromPreset('ro05-ex');
  }
  const n = raw.c.length;
  const m = raw.constraints.length;
  return {
    presetKey: raw.presetKey || 'custom',
    sense: raw.sense === 'min' ? 'min' : 'max',
    c: raw.c.map(toStr),
    constraints: raw.constraints.map((con) => ({
      a: Array.from({ length: n }, (_, j) => toStr(con.a?.[j] ?? 0)),
      b: toStr(con.b),
    })),
    x: Array.from({ length: n }, (_, j) => toStr(raw.x?.[j] ?? 0)),
    y: Array.from({ length: m }, (_, i) => toStr(raw.y?.[i] ?? 0)),
    note: typeof raw.note === 'string' ? raw.note : '',
  };
}

function BoolChip({ ok, okLabel, koLabel, title }) {
  return (
    <span
      className="chip"
      title={title}
      style={ok ? {
        color: 'var(--c-good)',
        borderColor: 'color-mix(in srgb, var(--c-good) 35%, transparent)',
        background: 'color-mix(in srgb, var(--c-good) 9%, transparent)',
      } : {
        color: 'var(--c-bad)',
        borderColor: 'color-mix(in srgb, var(--c-bad) 35%, transparent)',
        background: 'color-mix(in srgb, var(--c-bad) 9%, transparent)',
      }}
    >
      {ok ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
      {ok ? okLabel : koLabel}
    </span>
  );
}

export default function EcartsCalc({ request, onConsumed }) {
  const [raw, setRaw] = useStoredState('comp-input', fromPreset('ro05-ex'));
  const state = useMemo(() => safeState(raw), [raw]);

  useEffect(() => {
    if (!request || request.tab !== 'ecarts') return;
    if (request.preset && COMP_PRESETS[request.preset]) setRaw(fromPreset(request.preset));
    onConsumed?.();
  }, [request?.nonce]); // eslint-disable-line react-hooks/exhaustive-deps

  const parsed = useMemo(() => {
    const errors = [];
    const c = state.c.map(parseNum);
    const constraints = state.constraints.map((con) => ({
      a: con.a.map(parseNum),
      op: state.sense === 'min' ? '>=' : '<=',
      b: parseNum(con.b),
    }));
    const x = state.x.map(parseNum);
    const y = state.y.map(parseNum);

    if (c.some((v) => !Number.isFinite(v))) errors.push('Coefficient objectif invalide (entier, décimal ou fraction attendu).');
    constraints.forEach((con, i) => {
      if (con.a.some((v) => !Number.isFinite(v)) || !Number.isFinite(con.b)) {
        errors.push(`Contrainte ${i + 1} : coefficients ou second membre invalides.`);
      }
    });
    if (x.some((v) => !Number.isFinite(v))) errors.push('Composantes de x invalides (entier, décimal ou fraction attendu).');
    if (y.some((v) => !Number.isFinite(v))) errors.push('Composantes de y invalides (entier, décimal ou fraction attendu).');
    if (x.length !== c.length) errors.push(`Le vecteur x doit avoir ${c.length} composante${c.length > 1 ? 's' : ''}.`);
    if (y.length !== constraints.length) errors.push(`Le vecteur y doit avoir ${constraints.length} composante${constraints.length > 1 ? 's' : ''}.`);

    let res = null;
    if (!errors.length) {
      const r = checkComplementarity({ sense: state.sense, c, constraints, x, y });
      if (!r.ok) errors.push(...(r.errors || ['Valeurs invalides.']));
      else res = r;
    }

    const lhsAx = constraints.map((con) => con.a.reduce((acc, a, j) => acc + a * (x[j] || 0), 0));
    const aty = c.map((_, j) => constraints.reduce((acc, con, i) => acc + con.a[j] * (y[i] || 0), 0));

    return { errors, res, c, constraints, x, y, lhsAx, aty };
  }, [state]);

  const res = parsed.res;
  const n = state.c.length;
  const m = state.constraints.length;
  const isMin = state.sense === 'min';
  const comp = isMin ? '≥' : '≤';
  const opGlyph = isMin ? '≥' : '≤';

  const commit = (next) => setRaw({ ...next, presetKey: 'custom', note: '' });
  const loadPreset = (key) => setRaw(fromPreset(key));

  const setSense = (sense) => commit({ ...state, sense });
  const setC = (j, value) => commit({ ...state, c: state.c.map((v, k) => (k === j ? value : v)) });
  const setA = (i, j, value) => commit({
    ...state,
    constraints: state.constraints.map((con, k) => (
      k === i ? { ...con, a: con.a.map((v, l) => (l === j ? value : v)) } : con
    )),
  });
  const setB = (i, value) => commit({
    ...state,
    constraints: state.constraints.map((con, k) => (k === i ? { ...con, b: value } : con)),
  });
  const setX = (j, value) => commit({ ...state, x: state.x.map((v, k) => (k === j ? value : v)) });
  const setY = (i, value) => commit({ ...state, y: state.y.map((v, k) => (k === i ? value : v)) });

  const addVar = () => {
    if (n >= MAX_VARS) return;
    commit({
      ...state,
      c: [...state.c, '0'],
      constraints: state.constraints.map((con) => ({ ...con, a: [...con.a, '0'] })),
      x: [...state.x, '0'],
    });
  };
  const removeVar = (j) => {
    if (n <= 1) return;
    commit({
      ...state,
      c: state.c.filter((_, k) => k !== j),
      constraints: state.constraints.map((con) => ({ ...con, a: con.a.filter((_, k) => k !== j) })),
      x: state.x.filter((_, k) => k !== j),
    });
  };
  const addConstraint = () => {
    if (m >= MAX_CONS) return;
    commit({
      ...state,
      constraints: [...state.constraints, { a: state.c.map(() => '0'), b: '0' }],
      y: [...state.y, '0'],
    });
  };
  const removeConstraint = (i) => {
    if (m <= 1) return;
    commit({
      ...state,
      constraints: state.constraints.filter((_, k) => k !== i),
      y: state.y.filter((_, k) => k !== i),
    });
  };

  const sumProd = res ? [...res.prodS, ...res.prodE].reduce((a, b) => a + b, 0) : 0;
  const identity = res ? (isMin ? res.z - res.w : res.w - res.z) : 0;
  const preset = state.presetKey !== 'custom' ? COMP_PRESETS[state.presetKey] : null;

  let verdictText = '';
  if (res) {
    if (res.optimal) {
      verdictText = 'x et y sont réalisables et tous les écarts complémentaires sont nuls : x est optimal pour le primal et y est optimal pour le dual.';
    } else if (res.feasX && res.feasY) {
      const parts = [];
      if (!res.compS) parts.push('certains produits sᵢ yᵢ sont non nuls');
      if (!res.compE) parts.push('certains produits eⱼ xⱼ sont non nuls');
      verdictText = `x et y sont réalisables, mais les écarts complémentaires ne sont pas tous nuls (${parts.join(' et ')}) : le couple n’est pas optimal.`;
    } else {
      const parts = [];
      if (!res.feasX) parts.push('x n’est pas réalisable pour le primal');
      if (!res.feasY) parts.push('y n’est pas réalisable pour le dual');
      if (!res.compS || !res.compE) parts.push('de plus, les écarts complémentaires ne sont pas tous nuls');
      verdictText = `${parts.join(' ; ')} : le couple n’est pas optimal.`;
    }
  }

  return (
    <div className="h-full pane-scroll p-3 space-y-3">
      <div className="flex items-center gap-2 flex-wrap">
        <select
          className="select flex-1 min-w-[190px]"
          value={state.presetKey}
          onChange={(e) => {
            if (e.target.value === 'custom') setRaw({ ...state, presetKey: 'custom', note: '' });
            else loadPreset(e.target.value);
          }}
          aria-label="Jeu de données des écarts complémentaires"
        >
          <option value="custom">Personnalisé (mes valeurs)</option>
          {Object.entries(COMP_PRESETS).map(([key, p]) => (
            <option key={key} value={key}>{p.label}</option>
          ))}
        </select>
        <button
          type="button"
          className="btn btn-xs"
          onClick={() => loadPreset(state.presetKey === 'custom' ? 'ro05-ex' : state.presetKey)}
          title="Recharger le jeu de données sélectionné (ou l’exemple RO_05)"
        >
          <RotateCcw size={12} /> Réinitialiser
        </button>
      </div>

      {preset && (
        <div className="text-[11px] text-mut flex items-start gap-1.5">
          <Lightbulb size={13} className="shrink-0 mt-0.5" style={{ color: 'var(--c-accent)' }} />
          <span><span className="font-semibold text-ink2">{preset.source}</span> — {preset.label}. Toute modification passe le jeu en « Personnalisé ».</span>
        </div>
      )}

      {/* Données du primal */}
      <div className="card p-3 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="lbl">Primal et contraintes</div>
          <div className="flex items-center gap-1.5">
            <select
              className="select h-7 w-[112px] text-[12px]"
              value={state.sense}
              onChange={(e) => setSense(e.target.value)}
              aria-label="Sens du primal"
              title="Le type des contraintes est imposé par le sens : ≤ pour un MAX, ≥ pour un MIN"
            >
              <option value="max">Maximiser</option>
              <option value="min">Minimiser</option>
            </select>
            <span className="chip" title="Type imposé à toutes les contraintes primales">Contraintes {opGlyph === '≥' ? '≥' : '≤'}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[12.5px] text-ink2">Z =</span>
          {state.c.map((v, j) => (
            <span key={j} className="inline-flex items-center gap-1">
              {j > 0 && <span className="font-mono text-[12px] text-mut">+</span>}
              <input
                className="mini-input w-[52px] text-center"
                inputMode="decimal"
                value={v}
                onChange={(e) => setC(j, e.target.value)}
                aria-label={`Coefficient de x${j + 1} dans Z`}
                title="Entier, décimal ou fraction"
              />
              <span className="font-mono text-[11.5px] text-ink2">x<sub>{j + 1}</sub></span>
              <button
                type="button"
                className="icon-btn w-6! h-6!"
                onClick={() => removeVar(j)}
                disabled={n <= 1}
                title={n <= 1 ? 'Au moins une variable est nécessaire' : `Supprimer x${j + 1}`}
                aria-label={`Supprimer la variable ${j + 1}`}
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
            <span className="lbl">Contraintes · aᵢ x {opGlyph} bᵢ</span>
            <button
              type="button"
              className="btn btn-xs"
              onClick={addConstraint}
              disabled={m >= MAX_CONS}
              title="Ajouter une contrainte"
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
                <span
                  className="font-mono font-bold text-[12px] px-1.5 rounded border border-line"
                  title={`Contrainte ${comp} imposée par le sens ${isMin ? 'MIN' : 'MAX'}`}
                  style={{ color: 'var(--c-accent)', background: 'var(--c-panel2)' }}
                >
                  {opGlyph}
                </span>
                <input
                  className="mini-input w-[58px] text-center"
                  inputMode="decimal"
                  value={con.b}
                  onChange={(e) => setB(i, e.target.value)}
                  aria-label={`Second membre de la contrainte ${i + 1}`}
                  title="Second membre (entier, décimal ou fraction)"
                />
                <button
                  type="button"
                  className="icon-btn w-6! h-6!"
                  onClick={() => removeConstraint(i)}
                  disabled={m <= 1}
                  title={m <= 1 ? 'Au moins une contrainte est nécessaire' : 'Supprimer cette contrainte'}
                  aria-label={`Supprimer la contrainte ${i + 1}`}
                  style={m <= 1 ? { opacity: 0.3, cursor: 'default' } : undefined}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Vecteurs candidats */}
      <div className="card p-3 space-y-3">
        <div className="lbl">Vecteurs candidats x (primal) et y (dual)</div>
        <div>
          <div className="flex items-center justify-between gap-1.5 mb-1.5">
            <span className="text-[11.5px] font-semibold text-ink2">x — solution primale candidate <span className="font-mono font-normal text-mut">({n} composante{n > 1 ? 's' : ''})</span></span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {state.x.map((v, j) => (
              <label key={j} className="inline-flex items-center gap-1 rounded-lg border border-line px-1.5 py-1" style={{ background: 'var(--c-panel2)' }}>
                <span className="font-mono text-[11.5px] text-ink2">x<sub>{j + 1}</sub> =</span>
                <input
                  className="mini-input w-[62px] text-center"
                  style={{ background: 'var(--c-panel)' }}
                  inputMode="decimal"
                  value={v}
                  onChange={(e) => setX(j, e.target.value)}
                  aria-label={`Composante x${j + 1}`}
                  title="Entier, décimal ou fraction"
                />
              </label>
            ))}
          </div>
        </div>

        <div>
          <div className="text-[11.5px] font-semibold text-ink2 mb-1.5">y — solution duale candidate <span className="font-mono font-normal text-mut">({m} composante{m > 1 ? 's' : ''})</span></div>
          <div className="flex flex-wrap gap-1.5">
            {state.y.map((v, i) => (
              <label key={i} className="inline-flex items-center gap-1 rounded-lg border border-line px-1.5 py-1" style={{ background: 'var(--c-panel2)' }}>
                <span className="font-mono text-[11.5px] text-ink2">y<sub>{i + 1}</sub> =</span>
                <input
                  className="mini-input w-[62px] text-center"
                  style={{ background: 'var(--c-panel)' }}
                  inputMode="decimal"
                  value={v}
                  onChange={(e) => setY(i, e.target.value)}
                  aria-label={`Composante y${i + 1}`}
                  title="Entier, décimal ou fraction"
                />
              </label>
            ))}
          </div>
        </div>

        <p className="text-[10.5px] text-mut leading-relaxed">
          Types imposés par le sens du primal : {isMin ? 'MIN avec contraintes ≥' : 'MAX avec contraintes ≤'}.
          Les écarts primaux sont <span className="font-mono">sᵢ = {isMin ? '(Ax)ᵢ − bᵢ' : 'bᵢ − (Ax)ᵢ'}</span> et les écarts duaux
          <span className="font-mono"> eⱼ = {isMin ? 'cⱼ − (Aᵀy)ⱼ' : '(Aᵀy)ⱼ − cⱼ'}</span>.
        </p>
      </div>

      {/* Erreurs de saisie */}
      {parsed.errors.length > 0 && (
        <div
          className="card p-3 text-[12px] flex items-start gap-2"
          style={{ borderColor: 'color-mix(in srgb, var(--c-bad) 40%, transparent)', background: 'color-mix(in srgb, var(--c-bad) 7%, var(--c-panel))', color: 'var(--c-bad)' }}
        >
          <AlertTriangle size={15} className="shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            {parsed.errors.map((msg, i) => <div key={i}>{msg}</div>)}
          </div>
        </div>
      )}

      {/* Résultats */}
      {res && (
        <>
          <div
            className="card p-3.5 space-y-2.5"
            style={{ borderColor: `color-mix(in srgb, ${res.optimal ? 'var(--c-good)' : 'var(--c-bad)'} 40%, transparent)` }}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="chip"
                style={{
                  color: res.optimal ? 'var(--c-good)' : 'var(--c-bad)',
                  borderColor: `color-mix(in srgb, ${res.optimal ? 'var(--c-good)' : 'var(--c-bad)'} 38%, transparent)`,
                  background: `color-mix(in srgb, ${res.optimal ? 'var(--c-good)' : 'var(--c-bad)'} 10%, transparent)`,
                }}
              >
                {res.optimal ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                {res.optimal ? 'Couple optimal' : 'Couple non optimal'}
              </span>
              <BoolChip ok={res.feasX} okLabel="x réalisable" koLabel="x non réalisable" title="x ≥ 0 et toutes les contraintes primales sont vérifiées (sᵢ ≥ 0)" />
              <BoolChip ok={res.feasY} okLabel="y réalisable" koLabel="y non réalisable" title="y ≥ 0 et toutes les contraintes duales sont vérifiées (eⱼ ≥ 0)" />
              <BoolChip ok={res.compS && res.compE} okLabel="Écarts complémentaires nuls" koLabel="Écarts complémentaires non nuls" title="sᵢ yᵢ = 0 pour tout i et eⱼ xⱼ = 0 pour tout j" />
            </div>

            <p className="text-[12.5px] text-ink2 leading-relaxed">{verdictText}</p>

            <div className="answer-box space-y-1.5">
              {res.optimal ? (
                <div className="text-[14px] font-bold" style={{ color: 'var(--c-accent)' }}>
                  Z = W = <span className="font-mono">{fmtNum(res.z)}</span>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px]">
                  <span className="font-semibold text-ink">Z = cᵀx = <span className="font-mono">{fmtNum(res.z)}</span></span>
                  <span className="font-semibold text-ink">W = bᵀy = <span className="font-mono">{fmtNum(res.w)}</span></span>
                  <span className="font-mono text-[12px]" style={{ color: res.feasX && res.feasY ? 'var(--c-bad)' : 'var(--c-mut)' }}>
                    W − Z = {fmtNum(res.gap)}
                  </span>
                </div>
              )}
              <div className="text-[12px] text-ink2" title="Identité algébrique toujours vraie">
                Σ sᵢ yᵢ + Σ eⱼ xⱼ = <span className="font-mono font-semibold">{fmtNum(sumProd)}</span>
                <span className="text-mut"> = {isMin ? 'Z − W' : 'W − Z'} = </span>
                <span className="font-mono">{fmtNum(identity)}</span>
              </div>
              <p className="text-[11px] text-mut leading-relaxed">
                Pour un couple réalisable : un primal MAX donne <span className="font-mono">W − Z ≥ 0</span>, un primal MIN donne <span className="font-mono">Z − W ≥ 0</span>.
                Le couple est optimal si et seulement s’il est réalisable et si <span className="font-mono">Σ sᵢyᵢ + Σ eⱼxⱼ = 0</span>.
              </p>
            </div>

            {state.note && (
              <div
                className="rounded-lg border p-2.5 text-[12px] leading-relaxed flex items-start gap-2"
                style={{ borderColor: 'color-mix(in srgb, var(--c-accent2) 38%, transparent)', background: 'color-mix(in srgb, var(--c-accent2) 8%, transparent)', color: 'var(--c-ink2)' }}
              >
                <Info size={14} className="shrink-0 mt-0.5" style={{ color: 'var(--c-accent2)' }} />
                <span>{state.note}</span>
              </div>
            )}
          </div>

          {/* Écarts primaux */}
          <div className="card p-3 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="lbl flex items-center gap-1.5" style={{ color: 'var(--c-accent)' }}>
                <ArrowLeftRight size={13} /> Écarts primaux sᵢ et dual yᵢ
              </div>
              <span className="font-mono text-[10.5px] text-mut">sᵢ = {isMin ? '(Ax)ᵢ − bᵢ' : 'bᵢ − (Ax)ᵢ'}</span>
            </div>
            <div className="overflow-x-auto rounded-lg border border-line">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>i</th>
                    <th>(Ax)ᵢ</th>
                    <th>sᵢ</th>
                    <th>yᵢ</th>
                    <th>sᵢ × yᵢ</th>
                    <th>Complémentarité</th>
                  </tr>
                </thead>
                <tbody>
                  {res.s.map((si, i) => {
                    const prod = res.prodS[i];
                    const zero = Math.abs(prod) < 1e-7;
                    return (
                      <tr key={i}>
                        <td>{i + 1}</td>
                        <td>{fmtNum(parsed.lhsAx[i])}</td>
                        <td style={si < -1e-9 ? { color: 'var(--c-bad)' } : undefined}>{fmtNum(si)}</td>
                        <td style={parsed.y[i] < -1e-9 ? { color: 'var(--c-bad)' } : undefined}>{fmtNum(parsed.y[i])}</td>
                        <td style={{ color: zero ? 'var(--c-ink2)' : 'var(--c-bad)', fontWeight: zero ? 400 : 700 }}>{fmtNum(prod)}</td>
                        <td style={{ color: zero ? 'var(--c-good)' : 'var(--c-bad)' }}>{zero ? 'nul' : '≠ 0'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Écarts duaux */}
          <div className="card p-3 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="lbl flex items-center gap-1.5" style={{ color: 'var(--c-accent)' }}>
                <ArrowLeftRight size={13} /> Écarts duaux eⱼ et primal xⱼ
              </div>
              <span className="font-mono text-[10.5px] text-mut">eⱼ = {isMin ? 'cⱼ − (Aᵀy)ⱼ' : '(Aᵀy)ⱼ − cⱼ'}</span>
            </div>
            <div className="overflow-x-auto rounded-lg border border-line">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>j</th>
                    <th>(Aᵀy)ⱼ</th>
                    <th>eⱼ</th>
                    <th>xⱼ</th>
                    <th>eⱼ × xⱼ</th>
                    <th>Complémentarité</th>
                  </tr>
                </thead>
                <tbody>
                  {res.e.map((ej, j) => {
                    const prod = res.prodE[j];
                    const zero = Math.abs(prod) < 1e-7;
                    return (
                      <tr key={j}>
                        <td>{j + 1}</td>
                        <td>{fmtNum(parsed.aty[j])}</td>
                        <td style={ej < -1e-9 ? { color: 'var(--c-bad)' } : undefined}>{fmtNum(ej)}</td>
                        <td style={parsed.x[j] < -1e-9 ? { color: 'var(--c-bad)' } : undefined}>{fmtNum(parsed.x[j])}</td>
                        <td style={{ color: zero ? 'var(--c-ink2)' : 'var(--c-bad)', fontWeight: zero ? 400 : 700 }}>{fmtNum(prod)}</td>
                        <td style={{ color: zero ? 'var(--c-good)' : 'var(--c-bad)' }}>{zero ? 'nul' : '≠ 0'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
