import { useEffect, useMemo } from 'react';
import {
  Plus, Trash2, RotateCcw, CheckCircle2, XCircle, AlertTriangle, Lightbulb, Target, Table2,
} from 'lucide-react';
import { useStoredState } from '../../lib/storage.js';
import { SIMPLEX_PRESETS } from '../../data/presets.js';
import { solveSimplex, parseNum, fmtNum, fmtPair } from '../../lib/lp.js';
import { MAX_VARS, MAX_CONS, toStr, polyStr } from './shared.jsx';

function fromPreset(key) {
  const p = SIMPLEX_PRESETS[key] || SIMPLEX_PRESETS['ro04-exemple'];
  return {
    presetKey: SIMPLEX_PRESETS[key] ? key : 'ro04-exemple',
    sense: p.sense === 'min' ? 'min' : 'max',
    c: p.c.map(toStr),
    constraints: p.constraints.map((con) => ({
      a: con.a.map(toStr), op: con.op, b: toStr(con.b),
    })),
    rename: p.rename ? { ...p.rename } : null,
  };
}

function fromCustom(custom) {
  const c = (custom.c || []).map(toStr);
  const n = c.length || 1;
  return {
    presetKey: 'custom',
    sense: custom.sense === 'min' ? 'min' : 'max',
    c: c.length ? c : ['0'],
    constraints: (custom.constraints || []).map((con) => ({
      a: Array.from({ length: n }, (_, j) => toStr(con.a?.[j] ?? 0)),
      op: ['<=', '>=', '='].includes(con.op) ? con.op : '<=',
      b: toStr(con.b),
    })),
    rename: custom.rename && typeof custom.rename === 'object' ? { ...custom.rename } : null,
  };
}

function safeState(raw) {
  if (!raw || !Array.isArray(raw.c) || !raw.c.length || !Array.isArray(raw.constraints) || !raw.constraints.length) {
    return fromPreset('ro04-exemple');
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
    rename: raw.rename && typeof raw.rename === 'object' ? raw.rename : null,
  };
}

const STATUS = {
  optimal: { label: 'Optimum atteint', color: 'var(--c-good)', Icon: CheckCircle2 },
  infeasible: { label: 'Problème non réalisable', color: 'var(--c-bad)', Icon: XCircle },
  unbounded: { label: 'Solution non bornée', color: 'var(--c-bad)', Icon: XCircle },
  error: { label: 'Saisie incomplète', color: 'var(--c-bad)', Icon: AlertTriangle },
};

function statusOf(result) {
  return STATUS[result?.status] || STATUS.error;
}

export default function SimplexCalc({ request, onConsumed }) {
  const [raw, setRaw] = useStoredState('simplex-input', fromPreset('ro04-exemple'));
  const state = useMemo(() => safeState(raw), [raw]);

  useEffect(() => {
    if (!request || request.tab !== 'simplexe') return;
    if (request.custom) setRaw(fromCustom(request.custom));
    else if (request.preset && SIMPLEX_PRESETS[request.preset]) setRaw(fromPreset(request.preset));
    onConsumed?.();
  }, [request?.nonce]); // eslint-disable-line react-hooks/exhaustive-deps

  const parsed = useMemo(() => ({
    sense: state.sense,
    c: state.c.map(parseNum),
    constraints: state.constraints.map((con) => ({
      a: con.a.map(parseNum), op: con.op, b: parseNum(con.b),
    })),
  }), [state]);

  const result = useMemo(() => solveSimplex(parsed), [parsed]);

  const commit = (next, keepPreset = false) => {
    setRaw({
      ...next,
      presetKey: keepPreset ? next.presetKey : 'custom',
    });
  };

  const loadPreset = (key) => setRaw(fromPreset(key));
  const setSense = (sense) => commit({ ...state, sense });
  const setC = (j, value) => commit({ ...state, c: state.c.map((v, k) => (k === j ? value : v)) });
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
    if (state.c.length >= MAX_VARS) return;
    commit({
      ...state,
      c: [...state.c, '0'],
      constraints: state.constraints.map((con) => ({ ...con, a: [...con.a, '0'] })),
    });
  };
  const removeVar = (j) => {
    if (state.c.length <= 1) return;
    commit({
      ...state,
      c: state.c.filter((_, k) => k !== j),
      constraints: state.constraints.map((con) => ({ ...con, a: con.a.filter((_, k) => k !== j) })),
    });
  };
  const addConstraint = () => {
    if (state.constraints.length >= MAX_CONS) return;
    commit({
      ...state,
      constraints: [...state.constraints, { a: state.c.map(() => '0'), op: '<=', b: '10' }],
    });
  };
  const removeConstraint = (i) => {
    if (state.constraints.length <= 1) return;
    commit({ ...state, constraints: state.constraints.filter((_, k) => k !== i) });
  };

  const labelVar = (name) => (state.rename && state.rename[name]) || name;
  const n = state.c.length;
  const m = state.constraints.length;
  const st = statusOf(result);
  const StatusIcon = st.Icon;
  const isOptimal = result.ok && result.status === 'optimal';
  const isMin = state.sense === 'min';

  // ----- Forme standard (affichage) -----
  const standard = useMemo(() => {
    if (!result.ok) return null;
    const objTerms = [];
    result.varNames.forEach((name, j) => {
      const coef = result.objective[j];
      objTerms.push({ coef, name: name.startsWith('x') && state.rename?.[name] ? state.rename[name] : name });
    });
    const objStr = polyStr(objTerms);
    const rows = result.standardRows.map((r, i) => {
      const terms = r.a.map((coef, j) => ({ coef, name: state.rename?.[`x${j + 1}`] || `x${j + 1}` }));
      if (r.op === '<=') {
        terms.push({ coef: 1, name: r.slack });
      } else if (r.op === '>=') {
        terms.push({ coef: -1, name: r.slack });
        terms.push({ coef: 1, name: r.art });
      } else {
        terms.push({ coef: 1, name: r.art });
      }
      return { lhs: polyStr(terms), b: fmtNum(r.b) };
    });
    return { objStr, rows };
  }, [result, state.rename]);

  const solutionRows = useMemo(() => {
    if (!isOptimal) return [];
    return result.varNames.map((name, j) => {
      let val = 0;
      if (j < result.x.length) val = result.x[j];
      else if (result.slacks[name] !== undefined) val = result.slacks[name];
      else if (result.artificials[name] !== undefined) val = result.artificials[name];
      return { name, label: labelVar(name), val };
    });
  }, [isOptimal, result]); // eslint-disable-line react-hooks/exhaustive-deps

  const tableauCount = result.ok ? result.tableaux.length : 0;

  return (
    <div className="h-full pane-scroll p-3 space-y-3">
      {/* Sélecteur de jeu */}
      <div className="flex items-center gap-2 flex-wrap">
        <select
          className="select flex-1 min-w-[190px]"
          value={state.presetKey}
          onChange={(e) => {
            if (e.target.value === 'custom') setRaw({ ...state, presetKey: 'custom' });
            else loadPreset(e.target.value);
          }}
          aria-label="Jeu de données du solveur simplexe"
        >
          <option value="custom">Personnalisé (mes coefficients)</option>
          {Object.entries(SIMPLEX_PRESETS).map(([key, p]) => (
            <option key={key} value={key}>{p.label}</option>
          ))}
        </select>
        <button
          type="button"
          className="btn btn-xs"
          onClick={() => loadPreset(state.presetKey === 'custom' ? 'ro04-exemple' : state.presetKey)}
          title="Recharger le jeu de données sélectionné (ou l’exemple du cours)"
        >
          <RotateCcw size={12} /> Réinitialiser
        </button>
      </div>

      {state.presetKey !== 'custom' && SIMPLEX_PRESETS[state.presetKey] && (
        <div className="text-[11px] text-mut flex items-start gap-1.5">
          <Lightbulb size={13} className="shrink-0 mt-0.5" style={{ color: 'var(--c-accent)' }} />
          <span><span className="font-semibold text-ink2">{SIMPLEX_PRESETS[state.presetKey].source}</span> — source du cours / TD. Toute modification passe le jeu en « Personnalisé ».</span>
        </div>
      )}

      {/* Éditeur du programme linéaire */}
      <div className="card p-3 space-y-3">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <div>
            <div className="lbl mb-1.5">Programme linéaire (forme initiale)</div>
            <div className="flex flex-wrap items-center gap-1.5">
              <select
                className="select w-[112px]"
                value={state.sense}
                onChange={(e) => setSense(e.target.value)}
                aria-label="Sens de l’optimisation"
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
                    aria-label={`Coefficient de ${labelVar(`x${j + 1}`)} dans la fonction objectif`}
                    title="Entier, décimal (1,5 ou 1.5) ou fraction (3/2)"
                  />
                  <span className="font-mono text-[12px] text-ink2">{labelVar(`x${j + 1}`)}</span>
                  <button
                    type="button"
                    className="icon-btn w-6! h-6!"
                    onClick={() => removeVar(j)}
                    disabled={n <= 1}
                    title={n <= 1 ? 'Au moins une variable est nécessaire' : `Supprimer ${labelVar(`x${j + 1}`)}`}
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
                title="Ajouter une variable de décision"
                style={n >= MAX_VARS ? { opacity: 0.45, cursor: 'default' } : undefined}
              >
                <Plus size={12} /> Variable
              </button>
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="lbl">Contraintes · variables ≥ 0</span>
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
                    {(j > 0 || i > -1) && j > 0 && <span className="font-mono text-[11px] text-mut">+</span>}
                    <input
                      className="mini-input w-[48px] text-center"
                      inputMode="decimal"
                      value={v}
                      onChange={(e) => setA(i, j, e.target.value)}
                      aria-label={`Coefficient de ${labelVar(`x${j + 1}`)} dans la contrainte ${i + 1}`}
                      title="Entier, décimal ou fraction"
                    />
                    <span className="font-mono text-[11.5px] text-ink2">{labelVar(`x${j + 1}`)}</span>
                  </span>
                ))}
                <select
                  className="select h-7 w-[58px] px-1 text-[12px]"
                  value={con.op}
                  onChange={(e) => setOp(i, e.target.value)}
                  aria-label={`Type de la contrainte ${i + 1}`}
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
          <p className="text-[10.5px] text-mut mt-2 leading-relaxed">
            Le solveur applique la méthode du Grand M : les contraintes « ≥ » et « = » reçoivent une variable artificielle
            pénalisée par −M dans la fonction objectif. Les seconds membres négatifs sont d’abord multipliés par −1.
          </p>
        </div>
      </div>

      {/* Forme standard */}
      {result.ok && standard && (
        <div className="card p-3 space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="lbl flex items-center gap-1.5">
              <Table2 size={13} style={{ color: 'var(--c-accent)' }} /> Forme standard du solveur
            </div>
            {isMin && <span className="chip chip-amber">Min Z ⟺ Max Z′ = −Z</span>}
            {result.standardRows.some((r, i) => {
              const orig = parsed.constraints[i];
              return orig && (orig.op !== r.op || orig.b < 0);
            }) && <span className="chip">Second membre normalisé</span>}
          </div>
          <div className="rounded-xl border border-line p-2.5 font-mono text-[12px] leading-relaxed overflow-x-auto" style={{ background: 'var(--c-panel2)' }}>
            <div>
              <span className="text-mut">{isMin ? "Max Z′ = −Z" : 'Max Z'}</span>
              <span className="text-ink"> = {standard.objStr}</span>
            </div>
            <div className="text-mut mt-1">s.c.</div>
            {standard.rows.map((r, i) => (
              <div key={i} className="pl-3 text-ink2">
                <span className="text-mut">{i + 1}) </span>{r.lhs} = {r.b}
              </div>
            ))}
            <div className="pl-3 text-mut mt-1">
              x<sub>j</sub>
              {result.kinds.includes('e') && <>, e<sub>i</sub></>}
              {result.kinds.includes('a') && <>, V<sub>k</sub></>}
              {' '}≥ 0
            </div>
          </div>
          <p className="text-[10.5px] text-mut leading-relaxed">
            Ligne objectif des tableaux : coefficients de <span className="font-mono">−Z</span>{isMin ? '′' : ''} (le membre droit vaut alors −Z′ à l’optimum). Les variables d’écart <span className="font-mono">e</span> ont un coût réduit nul ; les variables artificielles <span className="font-mono">V</span> sont pénalisées par −M.
          </p>
        </div>
      )}

      {/* Conclusion */}
      {!result.ok ? (
        <div
          className="card p-3.5 space-y-1.5"
          style={{ borderColor: 'color-mix(in srgb, var(--c-bad) 40%, transparent)', background: 'color-mix(in srgb, var(--c-bad) 7%, var(--c-panel))' }}
        >
          <div className="text-[13px] font-bold flex items-center gap-1.5" style={{ color: 'var(--c-bad)' }}>
            <AlertTriangle size={15} /> {st.label}
          </div>
          <p className="text-[12.5px] text-ink2 leading-relaxed">{result.message}</p>
        </div>
      ) : (
        <div
          className="card p-3.5 space-y-2.5"
          style={{ borderColor: `color-mix(in srgb, ${st.color} 40%, transparent)` }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="chip"
              style={{
                color: st.color,
                borderColor: `color-mix(in srgb, ${st.color} 38%, transparent)`,
                background: `color-mix(in srgb, ${st.color} 10%, transparent)`,
              }}
            >
              <StatusIcon size={12} /> {st.label}
            </span>
            <span className="chip"><Target size={11} /> {isMin ? 'Minimisation' : 'Maximisation'}</span>
            {result.multiple && <span className="chip chip-amber" title="Une variable hors base a un coût réduit nul : il existe une infinité de solutions optimales.">Optimum multiple</span>}
            {result.degenerate && <span className="chip chip-amber" title="Au moins une variable de base est nulle à l’optimum.">Solution dégénérée</span>}
          </div>
          <p className="text-[12.5px] text-ink2 leading-relaxed">{result.message}</p>

          {isOptimal && (
            <div className="answer-box space-y-2">
              <div className="text-[14px] font-bold" style={{ color: 'var(--c-accent)' }}>
                {isMin ? 'Zmin' : 'Zmax'} ={' '}
                <span className="font-mono">{fmtNum(result.Z)}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {solutionRows.map(({ label, val }, j) => {
                  const name = result.varNames[j];
                  const isArt = result.kinds[j] === 'a';
                  const isSlack = result.kinds[j] === 'e';
                  return (
                    <span
                      key={name}
                      className="chip font-mono"
                      style={isArt ? { opacity: 0.72 } : undefined}
                      title={isArt ? 'Variable artificielle (doit être nulle à l’optimum)' : isSlack ? 'Variable d’écart' : 'Variable de décision'}
                    >
                      {label} = {fmtNum(val)}
                    </span>
                  );
                })}
              </div>
              {result.multiple && (
                <p className="text-[11.5px] text-mut leading-relaxed">
                  Une variable hors base possède un coût réduit nul dans le dernier tableau : le critère d’optimalité est vérifié, mais d’autres solutions optimales existent (arête ou face optimale).
                </p>
              )}
              {result.degenerate && (
                <p className="text-[11.5px] text-mut leading-relaxed">
                  Une variable de base est nulle dans la solution optimale : la solution est dégénérée (le nombre de variables positives est inférieur au nombre de contraintes).
                </p>
              )}
            </div>
          )}

          {result.status === 'unbounded' && (
            <p className="text-[12px] text-mut leading-relaxed">
              La colonne entrante ne contient aucun coefficient strictement positif : aucune variable ne peut sortir de la base.
              Le critère de Dantzig signale une direction d’amélioration infinie, donc pas d’optimum fini.
            </p>
          )}

          {result.status === 'infeasible' && (
            <p className="text-[12px] text-mut leading-relaxed">
              Après application du critère d’optimalité, au moins une variable artificielle reste strictement positive en base :
              aucune solution ne satisfait toutes les contraintes. Le membre droit final ne donne donc pas de Z optimal.
            </p>
          )}
        </div>
      )}

      {/* Tableaux du simplexe */}
      {result.ok && tableauCount > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h3 className="text-[13.5px] font-bold text-ink flex items-center gap-1.5">
              <Table2 size={15} style={{ color: 'var(--c-accent)' }} />
              Tableaux du simplexe
              <span className="font-mono text-[11px] text-mut font-medium">({tableauCount} tableau{tableauCount > 1 ? 'x' : ''})</span>
            </h3>
            <span className="text-[10.5px] text-mut">Pivot en orange · colonne entrante en surbrillance</span>
          </div>

          {result.tableaux.map((snap, ti) => {
            const enterCol = snap.entering ? snap.colNames.indexOf(snap.entering) : -1;
            const pivot = snap.pivot || null;
            const leaveRow = pivot ? pivot.row : -1;
            const isLast = ti === result.tableaux.length - 1;
            const lastGood = isLast && result.status === 'optimal';
            const lastBad = isLast && (result.status === 'unbounded' || result.status === 'infeasible');
            const tag = ti === 0 ? 'Tableau initial' : isLast && result.status === 'optimal' ? 'Tableau final — optimal' : isLast && result.status === 'unbounded' ? 'Tableau final — non borné' : isLast && result.status === 'infeasible' ? 'Tableau final — non réalisable' : `Itération ${ti}`;
            return (
              <div key={ti} className="card p-3 space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[12.5px] font-bold text-ink">Tableau {ti + 1}</span>
                  <span className="chip" style={lastGood ? { color: 'var(--c-good)', borderColor: 'color-mix(in srgb, var(--c-good) 35%, transparent)' } : lastBad ? { color: 'var(--c-bad)', borderColor: 'color-mix(in srgb, var(--c-bad) 35%, transparent)' } : undefined}>
                    {tag}
                  </span>
                  {snap.entering && (
                    <span className="chip chip-accent" title="Variable qui entre en base (coefficient le plus positif de la ligne objectif)">
                      Entrante : {labelVar(snap.entering)}
                    </span>
                  )}
                  {pivot && snap.leaving && (
                    <span className="chip chip-amber" title="Variable qui sort de la base (plus petit rapport positif)">
                      Sortante : {labelVar(snap.leaving)}
                    </span>
                  )}
                  {pivot && (
                    <span className="chip chip-amber" title="Élément pivot">
                      Pivot = {fmtNum(snap.rows[pivot.row][pivot.col])}
                    </span>
                  )}
                  {isLast && !pivot && result.status === 'unbounded' && snap.entering && (
                    <span className="chip" style={{ color: 'var(--c-bad)' }}>Aucune variable sortante</span>
                  )}
                </div>

                <div className="overflow-x-auto rounded-xl border border-line">
                  <table className="tbl">
                    <thead>
                      <tr>
                        <th>Base</th>
                        {snap.colNames.map((name, j) => (
                          <th
                            key={name}
                            style={j === enterCol ? {
                              color: 'var(--c-accent)',
                              background: 'color-mix(in srgb, var(--c-accent) 13%, var(--c-panel2))',
                            } : undefined}
                          >
                            {labelVar(name)}
                          </th>
                        ))}
                        <th>Membre droit</th>
                        <th>Rapport</th>
                      </tr>
                    </thead>
                    <tbody>
                      {snap.rows.map((row, i) => {
                        const ratio = snap.ratios ? snap.ratios[i] : null;
                        return (
                          <tr key={i} className={leaveRow === i ? 'is-pivot' : ''}>
                            <td>{labelVar(snap.basic[i])}</td>
                            {row.slice(0, snap.nCols).map((v, j) => {
                              const isPivotCell = !!pivot && pivot.row === i && pivot.col === j;
                              return (
                                <td
                                  key={j}
                                  className={isPivotCell ? 'pivot-cell' : ''}
                                  style={!isPivotCell && j === enterCol ? { background: 'color-mix(in srgb, var(--c-accent) 6%, transparent)' } : undefined}
                                >
                                  {fmtNum(v)}
                                </td>
                              );
                            })}
                            <td className="font-semibold text-ink">{fmtNum(row[snap.nCols])}</td>
                            <td style={leaveRow === i ? { color: 'var(--c-accent2)', fontWeight: 700 } : { color: 'var(--c-mut)' }}>
                              {typeof ratio === 'number' && Number.isFinite(ratio) ? fmtNum(ratio) : '—'}
                            </td>
                          </tr>
                        );
                      })}
                      <tr style={{ background: 'color-mix(in srgb, var(--c-accent) 6%, var(--c-panel2))' }}>
                        <td style={{ background: 'color-mix(in srgb, var(--c-accent) 9%, var(--c-panel2))', color: 'var(--c-accent)' }}>
                          {isMin ? '−Z′' : '−Z'}
                        </td>
                        {snap.objPairs.map((p, j) => (
                          <td
                            key={j}
                            className="font-semibold"
                            style={{
                              color: j === snap.nCols ? 'var(--c-ink)' : 'var(--c-ink2)',
                              background: j === enterCol ? 'color-mix(in srgb, var(--c-accent) 9%, transparent)' : undefined,
                            }}
                          >
                            {fmtPair(p)}
                          </td>
                        ))}
                        <td style={{ color: 'var(--c-mut)' }}>—</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {snap.note && (
                  <p className="text-[11.5px] text-ink2 leading-relaxed flex items-start gap-1.5">
                    <Lightbulb size={13} className="shrink-0 mt-0.5" style={{ color: 'var(--c-accent2)' }} />
                    <span>{snap.note}</span>
                  </p>
                )}
                <p className="text-[10.5px] text-mut leading-relaxed">
                  Ligne « {isMin ? '−Z′' : '−Z'} » : coefficients de la fonction objectif du solveur (Z′ = −Z pour un MIN). Rapport = membre droit ÷ coefficient de la colonne entrante (seuls les coefficients &gt; 0 sont candidats).
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
