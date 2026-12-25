/* ------------------------------------------------------------------ *
 *  Outils PL : nombres, solveur simplexe (Grand M), dualité,         *
 *  écarts complémentaires, géométrie 2D.                             *
 * ------------------------------------------------------------------ */

export const M = 1e6;
const EPS = 1e-9;

export function parseNum(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : NaN;
  let s = String(v ?? '').trim().replace(',', '.').replace(/−/g, '-').replace(/\s+/g, '');
  if (!s) return NaN;
  if (/^-?\d+(\.\d+)?\/-?\d+(\.\d+)?$/.test(s)) {
    const [a, b] = s.split('/').map(Number);
    return b === 0 ? NaN : a / b;
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
}

function gcd(a, b) {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

/** Pretty fraction (or mixed term in M) for tableaux. */
export function fmtNum(v) {
  if (v === null || v === undefined || Number.isNaN(v)) return '—';
  if (Math.abs(v) < 1e-9) return '0';
  if (Math.abs(v) >= 1e4) {
    const b = Math.round(v / M);
    if (b !== 0) {
      const a = v - b * M;
      const aStr = Math.abs(a) < 1e-6 ? '' : fmtFrac(a);
      const bStr = Math.abs(b) === 1 ? 'M' : `${Math.abs(b)}M`;
      if (!aStr) return `${b < 0 ? '−' : ''}${bStr}`;
      return `${aStr} ${b < 0 ? '−' : '+'} ${bStr}`;
    }
  }
  return fmtFrac(v);
}

export function fmtFrac(v) {
  if (Math.abs(v) < 1e-9) return '0';
  if (Math.abs(v - Math.round(v)) < 1e-8) return String(Math.round(v)).replace('-', '−');
  const sign = v < 0 ? '−' : '';
  const x = Math.abs(v);
  let h1 = 1, h0 = 0, k1 = 0, k0 = 1, b = x;
  for (let i = 0; i < 24; i++) {
    const a = Math.floor(b);
    const h2 = a * h1 + h0;
    const k2 = a * k1 + k0;
    h0 = h1; h1 = h2; k0 = k1; k1 = k2;
    if (k1 > 100000) break;
    if (Math.abs(x - h1 / k1) < 1e-10) break;
    const frac = b - a;
    if (frac < 1e-12) break;
    b = 1 / frac;
  }
  if (k1 <= 100000 && Math.abs(x - h1 / k1) < 1e-6) {
    const g = gcd(h1, k1);
    const p = h1 / g, q = k1 / g;
    return p === q ? `${sign}${p}` : `${sign}${p}/${q}`;
  }
  return sign + x.toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
}

export function round4(v) {
  if (!Number.isFinite(v)) return '—';
  const r = Math.round(v * 10000) / 10000;
  return String(r).replace('-', '−');
}

function clean(v) {
  return Math.abs(v) < 1e-11 ? 0 : v;
}

/* --- Arithmétique symbolique a + b·M pour la ligne objectif (Grand M) --- */
const P0 = (a = 0, b = 0) => ({ a: clean(a), b: clean(b) });
const pSub = (p, q) => P0(p.a - q.a, p.b - q.b);
const pMulNum = (p, t) => P0(p.a * t, p.b * t);
const pZero = (p) => Math.abs(p.a) < 1e-9 && Math.abs(p.b) < 1e-9;
const pPos = (p) => (Math.abs(p.b) > 1e-9 ? p.b > 0 : p.a > 1e-9);

/** Compare deux coefficients a + bM (M assez grand) : > 0 si p > q. */
function pCmp(p, q) {
  const db = p.b - q.b;
  if (Math.abs(db) > 1e-9) return db;
  return p.a - q.a;
}

/** Affichage propre d'un coefficient a + b·M. */
export function fmtPair(p) {
  if (!p) return '—';
  const a = Math.abs(p.a) < 1e-9 ? 0 : p.a;
  const b = Math.abs(p.b) < 1e-9 ? 0 : p.b;
  const bStr = (coef) => {
    const neg = coef < 0;
    const abs = Math.abs(coef);
    const txt = Math.abs(abs - 1) < 1e-9 ? 'M' : `${fmtFrac(abs)}M`;
    return `${neg ? '−' : ''}${txt}`;
  };
  if (b === 0) return fmtFrac(a);
  if (a === 0) return bStr(b);
  return `${fmtFrac(a)} ${b < 0 ? '−' : '+'} ${bStr(Math.abs(b))}`;
}

/* ================================================================== *
 *  1. SIMPLEXE (Grand M)
 * ================================================================== */

/**
 * @param {{sense:'max'|'min', c:number[], constraints:{a:number[], op:'<='|'>='|'=', b:number}[]}} input
 */
export function solveSimplex(input) {
  const sense = input.sense === 'min' ? 'min' : 'max';
  const c0 = input.c || [];
  const cons0 = input.constraints || [];
  const n = c0.length;
  if (!n || cons0.length === 0) {
    return { ok: false, status: 'error', message: 'Renseignez une fonction objectif et au moins une contrainte.' };
  }
  for (const con of cons0) {
    if (!con.a || con.a.length !== n || con.a.some((v) => !Number.isFinite(v)) || !Number.isFinite(con.b)) {
      return { ok: false, status: 'error', message: 'Coefficients invalides dans les contraintes.' };
    }
    if (!['<=', '>=', '='].includes(con.op)) {
      return { ok: false, status: 'error', message: 'Type de contrainte invalide.' };
    }
  }
  if (c0.some((v) => !Number.isFinite(v))) {
    return { ok: false, status: 'error', message: 'Coefficients objectifs invalides.' };
  }

  const isMin = sense === 'min';
  const workC = isMin ? c0.map((v) => -v) : c0.slice();
  const m = cons0.length;

  // Normalisation des seconds membres
  const rowsData = cons0.map((con) => {
    let a = con.a.slice();
    let b = con.b;
    let op = con.op;
    if (b < -EPS) {
      a = a.map((v) => -v);
      b = -b;
      if (op === '<=') op = '>=';
      else if (op === '>=') op = '<=';
    }
    if (Math.abs(b) < EPS) b = 0;
    return { a, b, op };
  });

  // Construction des variables
  const varNames = [];
  const kinds = [];
  for (let j = 0; j < n; j++) { varNames.push(`x${j + 1}`); kinds.push('x'); }
  const slackCols = {}; // row -> col
  const artCols = {};
  let nSlack = 0, nArt = 0;
  rowsData.forEach((r, i) => {
    if (r.op === '<=' || r.op === '>=') {
      slackCols[i] = varNames.length;
      varNames.push(`e${++nSlack}`);
      kinds.push('e');
    }
  });
  rowsData.forEach((r, i) => {
    if (r.op === '>=' || r.op === '=') {
      artCols[i] = varNames.length;
      varNames.push(`V${++nArt}`);
      kinds.push('a');
    }
  });
  const N = varNames.length;

  const objective = new Array(N).fill(0);
  for (let j = 0; j < n; j++) objective[j] = workC[j];
  for (let j = 0; j < N; j++) if (kinds[j] === 'a') objective[j] = -M;

  const rows = [];
  const basic = [];
  rowsData.forEach((r, i) => {
    const row = new Array(N + 1).fill(0);
    for (let j = 0; j < n; j++) row[j] = r.a[j];
    if (r.op === '<=') { row[slackCols[i]] = 1; basic.push(slackCols[i]); }
    else if (r.op === '>=') { row[slackCols[i]] = -1; row[artCols[i]] = 1; basic.push(artCols[i]); }
    else { row[artCols[i]] = 1; basic.push(artCols[i]); }
    row[N] = r.b;
    rows.push(row);
  });

  let objP = new Array(N + 1).fill(null).map(() => P0());
  for (let j = 0; j < n; j++) objP[j] = P0(workC[j], 0);
  for (let j = 0; j < N; j++) if (kinds[j] === 'a') objP[j] = P0(0, -1);

  // Forcer les variables artificielles de base à 0 dans la ligne -Z
  basic.forEach((bv, i) => {
    const q = objP[bv];
    if (!pZero(q)) {
      for (let k = 0; k <= N; k++) objP[k] = pSub(objP[k], pMulNum(q, rows[i][k]));
    }
  });

  const snap = (extra = {}) => ({
    basic: basic.map((b) => varNames[b]),
    basicIdx: basic.map((b) => b),
    rows: rows.map((r) => r.map(clean)),
    obj: objP.map((p) => clean(p.a + p.b * M)),
    objPairs: objP.map((p) => ({ a: clean(p.a), b: clean(p.b) })),
    nCols: N,
    colNames: varNames,
    ...extra,
  });

  let tableaux = [snap({ kind: 'initial', note: 'Tableau initial : les variables d’écart (ou artificielles) forment la base.' })];
  let status = null;
  let pivots = 0;

  while (pivots < 80) {
    // Critère 1 de Dantzig : coefficient le plus positif de la ligne -Z (ordre a + bM)
    let enter = -1;
    let bestCoef = P0();
    for (let j = 0; j < N; j++) {
      if (pPos(objP[j]) && (enter === -1 || pCmp(objP[j], bestCoef) > 1e-9)) {
        bestCoef = objP[j];
        enter = j;
      }
    }
    if (enter === -1) {
      // Optimalité
      const last = tableaux[tableaux.length - 1];
      last.entering = null;
      last.ratios = rows.map(() => null);
      last.note = 'Tous les coefficients de la ligne −Z sont négatifs ou nuls : critère d’optimalité vérifié.';
      status = 'optimal';
      break;
    }

    // Critère 2 de Dantzig : plus petits rapports positifs
    const ratios = [];
    let leave = -1;
    let minRatio = Infinity;
    for (let i = 0; i < m; i++) {
      const aij = rows[i][enter];
      if (aij > EPS) {
        const rt = rows[i][N] / aij;
        ratios.push(rt);
        if (rt < minRatio - 1e-12 || (Math.abs(rt - minRatio) <= 1e-12 && leave !== -1 && basic[i] < basic[leave])) {
          minRatio = rt;
          leave = i;
        }
      } else {
        ratios.push(null);
      }
    }

    const last = tableaux[tableaux.length - 1];
    last.entering = varNames[enter];
    last.ratios = ratios;

    if (leave === -1) {
      last.leaving = null;
      last.pivot = null;
      last.note = 'Aucune variable sortante (colonne entrante sans coefficient positif) : solution non bornée.';
      status = 'unbounded';
      break;
    }

    // Snapshot avant pivotage : on met en évidence le pivot
    last.leaving = varNames[basic[leave]];
    last.pivot = { row: leave, col: enter };
    last.note = `Variable entrante : ${varNames[enter]} (coefficient ${fmtPair(bestCoef)}). Variable sortante : ${varNames[basic[leave]]} (rapport minimal ${fmtNum(minRatio)}). Pivot = ${fmtNum(rows[leave][enter])}.`;

    // Pivotage
    const p = rows[leave][enter];
    for (let k = 0; k <= N; k++) rows[leave][k] = clean(rows[leave][k] / p);
    for (let i = 0; i < m; i++) {
      if (i === leave) continue;
      const f = rows[i][enter];
      if (Math.abs(f) > EPS) {
        for (let k = 0; k <= N; k++) rows[i][k] = clean(rows[i][k] - f * rows[leave][k]);
      }
    }
    const fz = objP[enter];
    if (!pZero(fz)) {
      for (let k = 0; k <= N; k++) objP[k] = pSub(objP[k], pMulNum(fz, rows[leave][k]));
    }
    basic[leave] = enter;
    pivots++;
    tableaux.push(snap({ kind: 'pivot', note: `Nouveau tableau après pivotage (${varNames[enter]} entre en base, ${last.leaving} sort).` }));
  }

  if (!status) {
    status = 'error';
  }

  // Analyse finale
  const x = new Array(n).fill(0);
  basic.forEach((bv, i) => {
    if (bv < n) x[bv] = Math.max(0, rows[i][N]);
  });
  const artValues = basic
    .map((bv, i) => ({ name: varNames[bv], val: rows[i][N], kind: kinds[bv] }))
    .filter((o) => o.kind === 'a');
  const maxArt = artValues.reduce((mx, o) => Math.max(mx, o.val), 0);

  if ((status === 'optimal' || status === 'unbounded') && maxArt > 1e-6) {
    status = 'infeasible';
  }

  const zPair = P0(-objP[N].a, -objP[N].b); // -(−Z) = Z
  let Zprime = zPair.a + zPair.b * M;
  let Z = isMin ? -Zprime : Zprime;
  if (status === 'infeasible' || Math.abs(zPair.b) > 1e-7) Z = null;

  const basicSet = new Set(basic);
  let multiple = false;
  let degenerate = false;
  if (status === 'optimal') {
    for (let j = 0; j < N; j++) {
      if (!basicSet.has(j) && kinds[j] !== 'a' && pZero(objP[j])) multiple = true;
    }
    for (let i = 0; i < m; i++) if (Math.abs(rows[i][N]) < 1e-9) degenerate = true;
  }

  const eccValues = {};
  Object.entries(slackCols).forEach(([i, col]) => {
    const baseIdx = basic.indexOf(col);
    eccValues[varNames[col]] = baseIdx >= 0 ? Math.max(0, rows[baseIdx][N]) : 0;
  });
  const artValuesMap = {};
  Object.entries(artCols).forEach(([i, col]) => {
    const baseIdx = basic.indexOf(col);
    artValuesMap[varNames[col]] = baseIdx >= 0 ? Math.max(0, rows[baseIdx][N]) : 0;
  });

  return {
    ok: true,
    status,
    sense,
    isMin,
    Z,
    x,
    slacks: eccValues,
    artificials: artValuesMap,
    varNames,
    kinds,
    nCols: N,
    colNames: varNames,
    tableaux,
    multiple,
    degenerate,
    standardRows: rowsData.map((r, i) => ({ ...r, slack: slackCols[i] !== undefined ? varNames[slackCols[i]] : null, art: artCols[i] !== undefined ? varNames[artCols[i]] : null })),
    objective,
    message: {
      optimal: 'Solution optimale trouvée.',
      unbounded: 'Solution non bornée : la fonction objectif peut croître indéfiniment.',
      infeasible: 'Problème non réalisable : une variable artificielle reste strictement positive en base.',
      error: 'Impossible de résoudre le problème.',
    }[status],
  };
}

/* ================================================================== *
 *  2. DUALITÉ
 * ================================================================== */

/**
 * Transforme un primal général en dual (règles de RO_05).
 * signs : '>=' (xi ≥ 0), '<=' (xi ≤ 0), 'free' (xi libre)
 */
export function buildDual(primal) {
  const pSense = primal.sense === 'min' ? 'min' : 'max';
  const n = primal.c.length;
  const m = primal.constraints.length;
  const dualSense = pSense === 'max' ? 'min' : 'max';
  const dualC = primal.constraints.map((con) => con.b);

  const dualVarSigns = primal.constraints.map((con) => {
    if (pSense === 'max') {
      if (con.op === '<=') return '>=';
      if (con.op === '>=') return '<=';
      return 'free';
    }
    if (con.op === '>=') return '>=';
    if (con.op === '<=') return '<=';
    return 'free';
  });

  const dualConstraints = [];
  for (let j = 0; j < n; j++) {
    const col = primal.constraints.map((con) => con.a[j]);
    let op;
    const s = primal.signs[j];
    if (pSense === 'max') op = s === '>=' ? '>=' : s === '<=' ? '<=' : '=';
    else op = s === '>=' ? '<=' : s === '<=' ? '>=' : '=';
    dualConstraints.push({ a: col, op, b: primal.c[j] });
  }
  return { sense: dualSense, c: dualC, constraints: dualConstraints, signs: dualVarSigns };
}

/* ================================================================== *
 *  3. ÉCARTS COMPLÉMENTAIRES
 * ================================================================== */

export function checkComplementarity({ sense, c, constraints, x, y }) {
  const n = c.length;
  const m = constraints.length;
  const errors = [];
  if (x?.length !== n) errors.push(`Le vecteur primal x doit avoir ${n} composantes.`);
  if (y?.length !== m) errors.push(`Le vecteur dual y doit avoir ${m} composantes.`);
  if (x?.some((v) => !Number.isFinite(v)) || y?.some((v) => !Number.isFinite(v))) errors.push('Valeurs non numériques.');
  if (errors.length) return { ok: false, errors };

  const isMin = sense === 'min';
  const s = []; // écarts primaux
  for (let i = 0; i < m; i++) {
    const lhs = constraints[i].a.reduce((acc, aij, j) => acc + aij * x[j], 0);
    if (isMin) {
      if (constraints[i].op !== '>=') errors.push(`Pour un primal MIN, la contrainte ${i + 1} doit être de type ≥.`);
      s.push(lhs - constraints[i].b);
    } else {
      if (constraints[i].op !== '<=') errors.push(`Pour un primal MAX, la contrainte ${i + 1} doit être de type ≤.`);
      s.push(constraints[i].b - lhs);
    }
  }
  // écarts du dual : e = c − A^T y (MIN primal) ou e = A^T y − c (MAX primal)
  const e = [];
  for (let j = 0; j < n; j++) {
    const aty = constraints.reduce((acc, con, i) => acc + con.a[j] * y[i], 0);
    e.push(isMin ? c[j] - aty : aty - c[j]);
  }
  if (errors.length) return { ok: false, errors };

  const feasX = x.every((v) => v >= -1e-9) && s.every((v) => v >= -1e-9);
  const feasY = y.every((v) => v >= -1e-9) && e.every((v) => v >= -1e-9);
  const prodS = s.map((si, i) => si * y[i]);
  const prodE = e.map((ej, j) => ej * x[j]);
  const compS = prodS.every((v) => Math.abs(v) < 1e-7);
  const compE = prodE.every((v) => Math.abs(v) < 1e-7);
  const z = c.reduce((acc, cj, j) => acc + cj * x[j], 0);
  const w = constraints.reduce((acc, con, i) => acc + con.b * y[i], 0);
  const gap = w - z;
  const optimal = feasX && feasY && compS && compE;
  return {
    ok: true,
    s, e, prodS, prodE, feasX, feasY, compS, compE, z, w, gap, optimal,
  };
}

/* ================================================================== *
 *  4. GÉOMÉTRIE 2D (domaine admissible, sommets, optimum)
 * ================================================================== */

const GBIG = 1e5;

function clipHalfPlane(poly, a, b, c) {
  // conserve a*x + b*y <= c
  if (poly.length === 0) return [];
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const P = poly[i];
    const Q = poly[(i + 1) % poly.length];
    const fp = a * P.x + b * P.y - c;
    const fq = a * Q.x + b * Q.y - c;
    const inp = fp <= 1e-9;
    const inq = fq <= 1e-9;
    if (inp) out.push(P);
    if (inp !== inq) {
      const denom = fp - fq;
      if (Math.abs(denom) > 1e-15) {
        const t = fp / denom;
        out.push({ x: P.x + t * (Q.x - P.x), y: P.y + t * (Q.y - P.y) });
      }
    }
  }
  // supprimer les doublons
  return out.filter((p, i) => {
    const q = out[(i + 1) % out.length];
    return Math.hypot(p.x - q.x, p.y - q.y) > 1e-8;
  });
}

export function solvePlan2D({ objective, constraints }) {
  const { c1, c2, sense } = objective;
  const valid = [
    { a: 1, b: 0, op: '>=', c: 0 },
    { a: 0, b: 1, op: '>=', c: 0 },
    ...constraints.filter((con) => [con.a, con.b, con.c].every((v) => Number.isFinite(v))),
  ];

  let poly = [
    { x: 0, y: 0 }, { x: GBIG, y: 0 }, { x: GBIG, y: GBIG }, { x: 0, y: GBIG },
  ];
  for (const con of valid) {
    if (con.op === '>=') poly = clipHalfPlane(poly, -con.a, -con.b, -con.c);
    else if (con.op === '<=') poly = clipHalfPlane(poly, con.a, con.b, con.c);
    else if (con.op === '=') {
      poly = clipHalfPlane(poly, con.a, con.b, con.c);
      poly = clipHalfPlane(poly, -con.a, -con.b, -con.c);
    }
    if (poly.length === 0) break;
  }

  // Fenêtre d'affichage (inclut les intersections d'axes et les sommets finis)
  let maxCoord = 0;
  for (const con of constraints) {
    if (![con.a, con.b, con.c].every((v) => Number.isFinite(v))) continue;
    if (Math.abs(con.a) > 1e-12) { const x = con.c / con.a; if (x > 0 && x < 1e4) maxCoord = Math.max(maxCoord, x); }
    if (Math.abs(con.b) > 1e-12) { const y = con.c / con.b; if (y > 0 && y < 1e4) maxCoord = Math.max(maxCoord, y); }
  }
  for (const p of poly) {
    if (p.x <= GBIG / 2 && p.y <= GBIG / 2) {
      maxCoord = Math.max(maxCoord, p.x, p.y);
    }
  }
  const range = Math.min(1e4, Math.max(10, Math.ceil((maxCoord || 10) * 1.12)));
  const view = { xMin: 0, yMin: 0, xMax: range, yMax: range };

  if (poly.length === 0) {
    return { status: 'infeasible', regionUnbounded: false, feasiblePolygon: [], vertices: [], optimum: null, view };
  }

  const regionUnbounded = poly.some((p) => p.x > GBIG / 2 || p.y > GBIG / 2);
  const allVerts = poly.map((p) => ({ x: Math.abs(p.x) < 1e-8 ? 0 : p.x, y: Math.abs(p.y) < 1e-8 ? 0 : p.y }));

  const Z = (p) => c1 * p.x + c2 * p.y;
  const maximize = sense !== 'min';
  let best = null;
  for (const v of allVerts) {
    const z = Z(v);
    if (!best || (maximize ? z > best.z + 1e-9 : z < best.z - 1e-9)) best = { ...v, z };
  }

  const atInfinity = (p) => p.x > GBIG / 2 || p.y > GBIG / 2;
  let status = 'optimal';
  let optimum = null;

  if (best && atInfinity(best)) {
    status = 'unbounded';
  } else {
    // Sommets optimaux (éventuellement multiples)
    const optVerts = allVerts
      .filter((v) => !atInfinity(v))
      .map((v) => ({ ...v, z: Z(v) }))
      .filter((v) => Math.abs(v.z - best.z) < 1e-7);
    let segment = null;
    let multiple = false;
    if (optVerts.length >= 2) {
      let dmax = 0;
      for (let i = 0; i < optVerts.length; i++) {
        for (let j = i + 1; j < optVerts.length; j++) {
          const d = Math.hypot(optVerts[i].x - optVerts[j].x, optVerts[i].y - optVerts[j].y);
          if (d > dmax + 1e-9) { dmax = d; segment = [optVerts[i], optVerts[j]]; }
        }
      }
      multiple = dmax > 1e-6;
    }
    optimum = {
      x: best.x, y: best.y, z: best.z, multiple,
      segment,
      verts: optVerts,
    };
    status = regionUnbounded ? 'optimal-unbounded-region' : 'optimal';
  }

  // Polygone affichable (clippé à la fenêtre)
  let shown = poly;
  shown = clipHalfPlane(shown, -1, 0, 0);
  shown = clipHalfPlane(shown, 0, -1, 0);
  shown = clipHalfPlane(shown, 1, 0, range);
  shown = clipHalfPlane(shown, 0, 1, range);

  // Sommets visibles (fini, dans la fenêtre)
  const seen = [];
  const vertices = [];
  for (const v of allVerts) {
    if (atInfinity(v)) continue;
    if (v.x < -1e-6 || v.y < -1e-6 || v.x > range + 1e-6 || v.y > range + 1e-6) continue;
    if (seen.some((q) => Math.hypot(q.x - v.x, q.y - v.y) < 1e-5)) continue;
    seen.push(v);
    vertices.push({ x: v.x, y: v.y, z: Z(v) });
  }
  vertices.sort((a, b) => a.x - b.x || a.y - b.y);

  return {
    status, regionUnbounded, feasiblePolygon: shown, vertices, optimum, view,
  };
}
