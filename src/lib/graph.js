/* ------------------------------------------------------------------ *
 *  Algorithmes de graphes : Dijkstra, Bellman-Ford, Kruskal           *
 *  + jeux de données des TD (SMI-S5).                                *
 * ------------------------------------------------------------------ */

const EPS = 1e-9;

function nodeMap(nodes) {
  const m = new Map();
  for (const n of nodes) m.set(n.id, n);
  return m;
}

export function edgeId(e, i) {
  return e.id ?? `${e.from}-${e.to}-${i}`;
}

/** Plus court chemin (poids positifs ou nuls) — implémentation par balayage. */
export function dijkstra({ nodes, edges, sourceId, directed = false }) {
  if (!nodes?.length) return { ok: false, error: 'Ajoutez au moins un nœud.' };
  if (!nodes.some((n) => n.id === sourceId)) return { ok: false, error: 'Choisissez un nœud de départ.' };
  const neg = edges.find((e) => Number(e.w) < 0);
  if (neg) {
    return {
      ok: false,
      error: `Dijkstra exige des poids positifs ou nuls (arête ${neg.from}–${neg.to} : ${neg.w}). Utilisez plutôt Bellman-Ford.`,
    };
  }
  const ids = nodes.map((n) => n.id);
  const dist = {};
  const pred = {};
  const visited = new Set();
  for (const id of ids) { dist[id] = Infinity; pred[id] = null; }
  dist[sourceId] = 0;

  const adj = new Map(ids.map((id) => [id, []]));
  for (const e of edges) {
    const w = Number(e.w);
    if (!Number.isFinite(w)) continue;
    if (!adj.has(e.from) || !adj.has(e.to)) continue;
    adj.get(e.from).push({ to: e.to, w });
    if (!directed) adj.get(e.to).push({ to: e.from, w });
  }

  const order = [];
  const steps = [];
  let guard = 0;
  while (guard++ < nodes.length + 1) {
    let cur = null;
    for (const id of ids) {
      if (visited.has(id) || !Number.isFinite(dist[id])) continue;
      if (cur === null || dist[id] < dist[cur] - EPS) cur = id;
    }
    if (cur === null) break;
    visited.add(cur);
    order.push(cur);
    const updates = [];
    for (const { to, w } of adj.get(cur)) {
      if (visited.has(to)) continue;
      const nd = dist[cur] + w;
      if (nd < dist[to] - EPS) {
        const old = dist[to];
        dist[to] = nd;
        pred[to] = cur;
        updates.push({ to, from: cur, old, new: nd });
      }
    }
    steps.push({
      current: cur,
      visited: [...order],
      dist: { ...dist },
      updates,
    });
  }

  const unreachable = ids.filter((id) => !Number.isFinite(dist[id]));
  return { ok: true, dist, pred, order, steps, unreachable, sourceId };
}

/** Reconstruction d'un chemin à partir des prédécesseurs. */
export function buildPath(pred, sourceId, targetId) {
  if (!pred || sourceId === targetId) return [sourceId];
  const path = [];
  let cur = targetId;
  const seen = new Set();
  while (cur !== null && cur !== undefined) {
    if (seen.has(cur)) return null;
    seen.add(cur);
    path.push(cur);
    if (cur === sourceId) break;
    cur = pred[cur];
  }
  if (path[path.length - 1] !== sourceId) return null;
  return path.reverse();
}

/** Bellman-Ford : accessibilité et détection de cycle de poids négatif. */
export function bellmanFord({ nodes, edges, sourceId }) {
  if (!nodes?.length) return { ok: false, error: 'Ajoutez au moins un nœud.' };
  if (!nodes.some((n) => n.id === sourceId)) return { ok: false, error: 'Choisissez un nœud de départ.' };
  const ids = nodes.map((n) => n.id);
  const dist = {};
  const pred = {};
  for (const id of ids) { dist[id] = Infinity; pred[id] = null; }
  dist[sourceId] = 0;
  const n = nodes.length;
  const passes = [{ pass: 0, dist: { ...dist }, updates: [] }];
  let stable = false;
  let negativeCycle = false;

  for (let p = 1; p <= n - 1; p++) {
    const updates = [];
    for (const e of edges) {
      const w = Number(e.w);
      if (!Number.isFinite(w) || !(e.from in dist) || !(e.to in dist)) continue;
      if (!Number.isFinite(dist[e.from])) continue;
      const nd = dist[e.from] + w;
      if (nd < dist[e.to] - EPS) {
        const old = dist[e.to];
        dist[e.to] = nd;
        pred[e.to] = e.from;
        updates.push({ from: e.from, to: e.to, w, old, new: nd });
      }
    }
    passes.push({ pass: p, dist: { ...dist }, updates });
    if (updates.length === 0) { stable = true; break; }
  }

  if (!stable) {
    // n-ième passage : toute amélioration révèle un cycle de poids négatif accessible.
    const updates = [];
    for (const e of edges) {
      const w = Number(e.w);
      if (!Number.isFinite(w) || !(e.from in dist) || !(e.to in dist)) continue;
      if (!Number.isFinite(dist[e.from])) continue;
      if (dist[e.from] + w < dist[e.to] - EPS) {
        updates.push({ from: e.from, to: e.to, w, old: dist[e.to], new: dist[e.from] + w });
      }
    }
    negativeCycle = updates.length > 0;
    if (!negativeCycle) stable = true;
    passes.push({ pass: n, dist: { ...dist }, updates, verification: true });
  }

  const unreachable = ids.filter((id) => !Number.isFinite(dist[id]));
  return {
    ok: true,
    dist,
    pred,
    passes,
    stable,
    negativeCycle,
    unreachable,
    sourceId,
    n,
  };
}

/** Kruskal : arbre couvrant minimal (ou forêt si le graphe est non connexe). */
export function kruskal({ nodes, edges }) {
  const parent = new Map(nodes.map((n) => [n.id, n.id]));
  const rank = new Map(nodes.map((n) => [n.id, 0]));
  const find = (x) => {
    let r = x;
    while (parent.get(r) !== r) r = parent.get(r);
    while (parent.get(x) !== r) { const nxt = parent.get(x); parent.set(x, r); x = nxt; }
    return r;
  };
  const unite = (a, b) => {
    const ra = find(a), rb = find(b);
    if (ra === rb) return false;
    if ((rank.get(ra) || 0) < (rank.get(rb) || 0)) parent.set(ra, rb);
    else if ((rank.get(ra) || 0) > (rank.get(rb) || 0)) parent.set(rb, ra);
    else { parent.set(rb, ra); rank.set(ra, (rank.get(ra) || 0) + 1); }
    return true;
  };

  const comps = () => {
    const groups = new Map();
    for (const n of nodes) {
      const r = find(n.id);
      if (!groups.has(r)) groups.set(r, []);
      groups.get(r).push(n.id);
    }
    return [...groups.values()];
  };

  const sorted = edges
    .map((e, i) => ({ ...e, w: Number(e.w), _i: i, _id: edgeId(e, i) }))
    .filter((e) => Number.isFinite(e.w) && parent.has(e.from) && parent.has(e.to))
    .sort((a, b) => a.w - b.w || a._i - b._i);

  const rows = [];
  const selected = [];
  let total = 0;
  for (const e of sorted) {
    const before = comps();
    const same = find(e.from) === find(e.to);
    let accepted = false;
    if (!same) {
      unite(e.from, e.to);
      accepted = true;
      total += e.w;
      selected.push({ from: e.from, to: e.to, w: e.w, id: e._id });
    }
    rows.push({
      edge: e,
      w: e.w,
      accepted,
      reason: same ? 'cycle' : 'connexion',
      beforeCount: before.length,
      afterCount: accepted ? before.length - 1 : before.length,
      total,
    });
  }
  const finalComps = comps();
  return {
    ok: true,
    rows,
    selected,
    total,
    components: finalComps,
    connected: finalComps.length <= 1,
    edgeCount: selected.length,
    nodeCount: nodes.length,
  };
}

/* ------------------------------------------------------------------ *
 *  Jeux de données prêts à l'emploi (coordonnées logiques 800 × 500)  *
 * ------------------------------------------------------------------ */

export const GRAPH_PRESETS = {
  'td1-dijkstra': {
    label: 'TD1 Graphes — Dijkstra (S → T)',
    kind: 'dijkstra',
    directed: false,
    source: 'S',
    nodes: [
      { id: 'S', x: 60, y: 250 },
      { id: 'A', x: 150, y: 110 },
      { id: 'B', x: 160, y: 370 },
      { id: 'C', x: 300, y: 80 },
      { id: 'D', x: 300, y: 360 },
      { id: 'E', x: 480, y: 160 },
      { id: 'T', x: 660, y: 260 },
    ],
    edges: [
      { from: 'S', to: 'A', w: 4 },
      { from: 'S', to: 'B', w: 2 },
      { from: 'A', to: 'B', w: 1 },
      { from: 'A', to: 'C', w: 5 },
      { from: 'B', to: 'D', w: 8 },
      { from: 'C', to: 'D', w: 2 },
      { from: 'C', to: 'E', w: 6 },
      { from: 'D', to: 'E', w: 3 },
      { from: 'D', to: 'T', w: 7 },
      { from: 'E', to: 'T', w: 2 },
    ],
  },
  'td2-bellman': {
    label: 'TD2 Graphes — Bellman-Ford (S → D)',
    kind: 'bellman',
    directed: true,
    source: 'S',
    nodes: [
      { id: 'S', x: 80, y: 250 },
      { id: 'A', x: 220, y: 100 },
      { id: 'B', x: 220, y: 390 },
      { id: 'C', x: 420, y: 250 },
      { id: 'D', x: 640, y: 250 },
    ],
    // Ordre des arcs du corrigé : C→D, B→C, A→C, A→B, S→B, S→A
    edges: [
      { from: 'C', to: 'D', w: 2 },
      { from: 'B', to: 'C', w: 3 },
      { from: 'A', to: 'C', w: 4 },
      { from: 'A', to: 'B', w: -2 },
      { from: 'S', to: 'B', w: 8 },
      { from: 'S', to: 'A', w: 5 },
    ],
  },
  'td2-kruskal': {
    label: 'TD2 Graphes — Kruskal (arbre couvrant minimal)',
    kind: 'kruskal',
    directed: false,
    source: 'A',
    nodes: [
      { id: 'A', x: 110, y: 130 },
      { id: 'B', x: 290, y: 80 },
      { id: 'C', x: 430, y: 190 },
      { id: 'D', x: 230, y: 280 },
      { id: 'E', x: 490, y: 370 },
      { id: 'F', x: 300, y: 430 },
      { id: 'G', x: 670, y: 270 },
    ],
    // Ordre de tri du corrigé : A-D5, C-E5, D-F6, A-B7, B-E7, B-C8, E-F8, B-D9, E-G9, F-G11, D-E15
    edges: [
      { from: 'A', to: 'D', w: 5 },
      { from: 'C', to: 'E', w: 5 },
      { from: 'D', to: 'F', w: 6 },
      { from: 'A', to: 'B', w: 7 },
      { from: 'B', to: 'E', w: 7 },
      { from: 'B', to: 'C', w: 8 },
      { from: 'E', to: 'F', w: 8 },
      { from: 'B', to: 'D', w: 9 },
      { from: 'E', to: 'G', w: 9 },
      { from: 'F', to: 'G', w: 11 },
      { from: 'D', to: 'E', w: 15 },
    ],
  },
};

/** Exécute l'algorithme choisi sur un preset. */
export function solveGraphPreset(key) {
  const p = GRAPH_PRESETS[key];
  if (!p) return { ok: false, error: 'Preset inconnu.' };
  if (p.kind === 'kruskal') return { kind: 'kruskal', ...kruskal({ nodes: p.nodes, edges: p.edges }) };
  if (p.kind === 'bellman') return { kind: 'bellman', ...bellmanFord({ nodes: p.nodes, edges: p.edges, sourceId: p.source }) };
  return { kind: 'dijkstra', ...dijkstra({ nodes: p.nodes, edges: p.edges, sourceId: p.source, directed: !!p.directed }) };
}

export const fmtGraphDist = (v) => (v === Infinity || v === undefined ? '∞' : String(Math.round(v * 1000) / 1000).replace('-', '−'));
