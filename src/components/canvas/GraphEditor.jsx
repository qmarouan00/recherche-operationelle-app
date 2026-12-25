import { useEffect, useMemo, useRef } from 'react';
import { Plus, Trash2, RotateCcw, Download, X, Network, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useStoredState } from '../../lib/storage.js';
import { dijkstra, bellmanFord, kruskal, buildPath, edgeId, GRAPH_PRESETS, fmtGraphDist } from '../../lib/graph.js';
import { parseNum } from '../../lib/lp.js';
import { useElementSize, setupHiDpi, palette, downloadCanvasPng, drawPill } from '../../lib/draw.js';

const W = 800, H = 500, R_NODE = 16;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function targetForPreset(key) {
  if (key === 'td1-dijkstra') return 'T';
  if (key === 'td2-bellman') return 'D';
  return '';
}

function fromPreset(key) {
  const k = GRAPH_PRESETS[key] ? key : 'td1-dijkstra';
  const p = GRAPH_PRESETS[k];
  return {
    presetKey: k,
    algorithm: p.kind,
    directed: !!p.directed,
    sourceId: p.source || p.nodes[0].id,
    targetId: targetForPreset(k),
    nodes: p.nodes.map((n) => ({ ...n })),
    edges: p.edges.map((e) => ({ ...e })),
    selectedNodeId: null,
    edgeDraft: { from: p.nodes[0]?.id || '', to: p.nodes[1]?.id || '', w: 1 },
  };
}

function nextNodeId(nodes) {
  const used = new Set(nodes.map((n) => n.id));
  for (const ch of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') if (!used.has(ch)) return ch;
  for (let i = 1; i < 100; i++) if (!used.has(`N${i}`)) return `N${i}`;
  return `N${nodes.length + 1}`;
}

function geom(w, h) {
  const scale = Math.min((w - 18) / W, (h - 18) / H);
  return { scale, offX: (w - W * scale) / 2, offY: (h - H * scale) / 2 };
}

export default function GraphEditor({ request, onConsumed, theme }) {
  const [graph, setGraph] = useStoredState('canvas-graph', fromPreset('td1-dijkstra'));
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const dragRef = useRef(null);
  const size = useElementSize(wrapRef, { w: 560, h: 400 });

  const algorithm = graph.algorithm || 'dijkstra';
  const effectiveDirected = algorithm === 'bellman' ? true : !!graph.directed;

  useEffect(() => {
    if (request?.tab !== 'graph' || !request.preset) return;
    if (GRAPH_PRESETS[request.preset]) {
      setGraph(fromPreset(request.preset));
      onConsumed?.();
    }
  }, [request?.nonce]); // eslint-disable-line react-hooks/exhaustive-deps

  const result = useMemo(() => {
    if (algorithm === 'kruskal') return kruskal({ nodes: graph.nodes, edges: graph.edges });
    if (algorithm === 'bellman') return bellmanFord({ nodes: graph.nodes, edges: graph.edges, sourceId: graph.sourceId });
    return dijkstra({ nodes: graph.nodes, edges: graph.edges, sourceId: graph.sourceId, directed: !!graph.directed });
  }, [algorithm, graph.nodes, graph.edges, graph.sourceId, graph.directed]);

  const path = useMemo(() => {
    if (!result?.ok) return [];
    if (algorithm !== 'dijkstra' && algorithm !== 'bellman') return [];
    if (algorithm === 'bellman' && result.negativeCycle) return [];
    if (!graph.sourceId || !graph.targetId || graph.sourceId === graph.targetId) return [];
    return buildPath(result.pred, graph.sourceId, graph.targetId) || [];
  }, [result, algorithm, graph.sourceId, graph.targetId]);

  const pathEdgeSet = useMemo(() => {
    const list = [];
    for (let i = 0; i < path.length - 1; i++) list.push([path[i], path[i + 1]]);
    return list;
  }, [path]);

  const pathNodeSet = useMemo(() => new Set(path), [path]);
  const sourceExists = graph.nodes.some((n) => n.id === graph.sourceId);
  const targetExists = graph.nodes.some((n) => n.id === graph.targetId);

  /* ----------------------------- Dessin ----------------------------- */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { w, h } = size;
    const ctx = setupHiDpi(canvas, w, h);
    const pal = palette();
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    // Fond quadrillé discret
    ctx.save();
    ctx.strokeStyle = pal.line;
    ctx.lineWidth = 1;
    for (let gx = 40; gx < w; gx += 40) {
      ctx.beginPath(); ctx.moveTo(gx + 0.5, 0); ctx.lineTo(gx + 0.5, h); ctx.stroke();
    }
    for (let gy = 40; gy < h; gy += 40) {
      ctx.beginPath(); ctx.moveTo(0, gy + 0.5); ctx.lineTo(w, gy + 0.5); ctx.stroke();
    }
    ctx.restore();

    const { scale, offX, offY } = geom(w, h);
    const pos = new Map(graph.nodes.map((n) => [n.id, { x: offX + n.x * scale, y: offY + n.y * scale }]));
    const pred = result?.ok && algorithm !== 'kruskal' ? result.pred : null;
    const selectedIds = new Set(
      algorithm === 'kruskal' && result?.ok ? result.selected.map((e) => e.id) : []
    );
    const selectedKruskal = (e, i) => selectedIds.has(edgeId(e, i));

    // Regroupement des arêtes parallèles / antiparallèles pour éviter les superpositions
    const pairBuckets = new Map();
    graph.edges.forEach((e, i) => {
      const key = e.from < e.to ? `${e.from}|${e.to}` : `${e.to}|${e.from}`;
      if (!pairBuckets.has(key)) pairBuckets.set(key, []);
      pairBuckets.get(key).push(i);
    });
    const edgeBend = (e, i) => {
      const key = e.from < e.to ? `${e.from}|${e.to}` : `${e.to}|${e.from}`;
      const list = pairBuckets.get(key) || [];
      if (list.length <= 1) return 0;
      const rank = list.indexOf(i);
      const offset = (rank - (list.length - 1) / 2) * 26;
      return e.from < e.to ? offset : -offset;
    };

    const isTreeEdge = (e) => {
      if (!pred) return false;
      if (pred[e.to] === e.from) return true;
      if (!effectiveDirected && pred[e.from] === e.to) return true;
      return false;
    };
    const isPathEdge = (e) => pathEdgeSet.some(([a, b]) => (
      (e.from === a && e.to === b) || (!effectiveDirected && e.from === b && e.to === a)
    ));

    const geometryOf = (e, i) => {
      const a = pos.get(e.from), b = pos.get(e.to);
      if (!a || !b) return null;
      const dx = b.x - a.x, dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      const nx = -uy, ny = ux;
      const bend = edgeBend(e, i);
      const cx = (a.x + b.x) / 2 + nx * bend;
      const cy = (a.y + b.y) / 2 + ny * bend;
      const r = Math.min(R_NODE + 2, len / 2 - 1);
      // Tangentes au départ et à l'arrivée
      const d1x = cx - a.x, d1y = cy - a.y;
      const l1 = Math.hypot(d1x, d1y) || 1;
      const d2x = b.x - cx, d2y = b.y - cy;
      const l2 = Math.hypot(d2x, d2y) || 1;
      const x1 = a.x + (d1x / l1) * r, y1 = a.y + (d1y / l1) * r;
      const x2 = b.x - (d2x / l2) * r, y2 = b.y - (d2y / l2) * r;
      // Point milieu sur la courbe quadratique (t = 0.5)
      const mx = 0.25 * x1 + 0.5 * cx + 0.25 * x2;
      const my = 0.25 * y1 + 0.5 * cy + 0.25 * y2;
      return {
        a, b, len, ux, uy, bend, cx, cy,
        endUx: d2x / l2, endUy: d2y / l2,
        x1, y1, x2, y2, mx, my,
      };
    };

    const arrow = (g, color) => {
      const { x2, y2, endUx, endUy } = g;
      const sizeA = 9;
      const px = -endUy, py = endUx;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - endUx * sizeA + px * 4.5, y2 - endUy * sizeA + py * 4.5);
      ctx.lineTo(x2 - endUx * sizeA - px * 4.5, y2 - endUy * sizeA - py * 4.5);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.restore();
    };

    const drawOneEdge = (e, i, color, width) => {
      const g = geometryOf(e, i);
      if (!g) return;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(g.x1, g.y1);
      if (Math.abs(g.bend) > 1e-3) ctx.quadraticCurveTo(g.cx, g.cy, g.x2, g.y2);
      else ctx.lineTo(g.x2, g.y2);
      ctx.stroke();
      ctx.restore();
      if (effectiveDirected) arrow(g, color);
    };

    // 1. Arêtes de base
    graph.edges.forEach((e, i) => drawOneEdge(e, i, pal.line2, 2.2));

    // 2. Arêtes de l'arbre des plus courts chemins ou de l'arbre couvrant (en vert émeraude)
    graph.edges.forEach((e, i) => {
      const hot = algorithm === 'kruskal' ? selectedKruskal(e, i) : isTreeEdge(e);
      if (hot) drawOneEdge(e, i, pal.good, 4.2);
    });

    // 3. Chemin sélectionné (source → cible)
    graph.edges.forEach((e, i) => {
      if (isPathEdge(e)) drawOneEdge(e, i, pal.accent2, 5.4);
    });

    // 4. Poids des arêtes
    graph.edges.forEach((e, i) => {
      const g = geometryOf(e, i);
      if (!g) return;
      const hotPath = isPathEdge(e);
      const hot = hotPath || (algorithm === 'kruskal' ? selectedKruskal(e, i) : isTreeEdge(e));
      const off = Math.abs(g.bend) > 1e-3 ? 0 : 13;
      const lx = clamp(g.mx - g.uy * off, 22, w - 22);
      const ly = clamp(g.my + g.ux * off, 14, h - 14);
      const useY = Math.abs(g.bend) <= 1e-3 && Math.abs(g.uy) < 0.25 ? clamp(g.my - 15, 14, h - 14) : ly;
      drawPill(ctx, fmtGraphDist(Number(e.w)), lx, useY, {
        bg: pal.bg,
        fg: hotPath ? pal.accent2 : hot ? pal.good : pal.ink2,
        border: hotPath ? pal.accent2 : hot ? pal.good : pal.line2,
        font: '700 11px "JetBrains Mono Variable", monospace',
      });
    });

    // 5. Sommets
    graph.nodes.forEach((n) => {
      const p = pos.get(n.id);
      if (!p) return;
      const isSource = algorithm !== 'kruskal' && n.id === graph.sourceId;
      const isTarget = algorithm !== 'kruskal' && n.id === graph.targetId;
      const onPath = pathNodeSet.has(n.id);
      const selected = n.id === graph.selectedNodeId;

      ctx.save();
      if (selected) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, R_NODE + 4.5, 0, Math.PI * 2);
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = pal.accent2;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, R_NODE, 0, Math.PI * 2);
      ctx.fillStyle = isSource ? pal.accent : pal.bg2;
      ctx.fill();
      ctx.lineWidth = onPath ? 3 : 1.8;
      ctx.strokeStyle = onPath ? pal.accent2 : isSource ? pal.accent : pal.line2;
      ctx.stroke();
      ctx.fillStyle = isSource ? pal.bg : pal.ink;
      ctx.font = '800 13px "Plus Jakarta Sans Variable", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(n.id, p.x, p.y + 0.5);
      ctx.restore();

      if (isTarget && !onPath) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, R_NODE + 5, 0, Math.PI * 2);
        ctx.strokeStyle = pal.accent2;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
      }
    });

    // Légende en bas à gauche
    ctx.save();
    ctx.font = '600 10.5px "Plus Jakarta Sans Variable", sans-serif';
    const legend = algorithm === 'kruskal'
      ? 'Arêtes vertes = arbre couvrant minimal'
      : 'Arêtes vertes = arbre des plus courts chemins · orange = chemin vers la cible';
    const tw = ctx.measureText(legend).width;
    if (tw + 24 < w) {
      ctx.fillStyle = pal.bg;
      ctx.globalAlpha = 0.88;
      ctx.fillRect(6, h - 22, tw + 14, 17);
      ctx.globalAlpha = 1;
      ctx.fillStyle = pal.mut;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(legend, 13, h - 13);
    }
    ctx.restore();
  }, [graph, result, algorithm, effectiveDirected, pathEdgeSet, pathNodeSet, size, theme]);

  /* -------------------------- Interactions -------------------------- */
  const localGeometry = () => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { rect, ...geom(rect.width, rect.height) };
  };
  const clientToLogical = (e) => {
    const { rect, scale, offX, offY } = localGeometry();
    return { x: (e.clientX - rect.left - offX) / scale, y: (e.clientY - rect.top - offY) / scale, scale };
  };

  const onPointerDown = (e) => {
    const p = clientToLogical(e);
    let hit = null;
    for (const n of graph.nodes) {
      const dx = (n.x - p.x) * p.scale;
      const dy = (n.y - p.y) * p.scale;
      if (Math.hypot(dx, dy) <= R_NODE + 5) { hit = n; break; }
    }
    if (hit) {
      dragRef.current = { id: hit.id, pointerId: e.pointerId };
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    } else if (graph.selectedNodeId) {
      setGraph((g) => ({ ...g, selectedNodeId: null }));
    }
  };

  const onPointerMove = (e) => {
    const drag = dragRef.current;
    if (!drag) return;
    const p = clientToLogical(e);
    const nx = Math.round(clamp(p.x, 26, W - 26));
    const ny = Math.round(clamp(p.y, 26, H - 26));
    setGraph((g) => ({
      ...g,
      presetKey: 'custom',
      nodes: g.nodes.map((n) => (n.id === drag.id ? { ...n, x: nx, y: ny } : n)),
    }));
  };

  const onPointerUp = (e) => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (drag) {
      setGraph((g) => ({ ...g, selectedNodeId: drag.id }));
      try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    }
  };

  const loadPreset = (key) => {
    setGraph(fromPreset(key));
  };
  const patchGraph = (patch, custom = true) => setGraph((g) => ({ ...g, ...(custom ? { presetKey: 'custom' } : {}), ...patch }));

  const addNode = () => {
    setGraph((g) => {
      const id = nextNodeId(g.nodes);
      const idx = g.nodes.length;
      const angle = idx * 1.55;
      const x = Math.round(clamp(400 + 250 * Math.cos(angle), 60, W - 60));
      const y = Math.round(clamp(250 + 155 * Math.sin(angle), 60, H - 60));
      return { ...g, presetKey: 'custom', nodes: [...g.nodes, { id, x, y }], selectedNodeId: id };
    });
  };

  const deleteSelectedNode = () => {
    setGraph((g) => {
      if (!g.selectedNodeId || g.nodes.length <= 2) return g;
      const id = g.selectedNodeId;
      const nodes = g.nodes.filter((n) => n.id !== id);
      const edges = g.edges.filter((e) => e.from !== id && e.to !== id);
      const ids = new Set(nodes.map((n) => n.id));
      const sourceId = ids.has(g.sourceId) ? g.sourceId : nodes[0].id;
      const targetId = g.targetId && ids.has(g.targetId) && g.targetId !== id ? g.targetId : '';
      const fromOk = g.edgeDraft.from !== id && ids.has(g.edgeDraft.from);
      const toOk = g.edgeDraft.to !== id && ids.has(g.edgeDraft.to);
      const edgeDraft = {
        from: fromOk ? g.edgeDraft.from : nodes[0].id,
        to: toOk ? g.edgeDraft.to : (nodes[1] || nodes[0]).id,
        w: g.edgeDraft.w,
      };
      return { ...g, presetKey: 'custom', nodes, edges, sourceId, targetId, edgeDraft, selectedNodeId: null };
    });
  };

  const addEdge = () => {
    setGraph((g) => {
      const { from, to, w } = g.edgeDraft;
      const ids = new Set(g.nodes.map((n) => n.id));
      if (!ids.has(from) || !ids.has(to) || from === to || !Number.isFinite(w)) return g;
      return { ...g, presetKey: 'custom', edges: [...g.edges, { from, to, w }] };
    });
  };

  const removeEdge = (idx) => {
    setGraph((g) => ({ ...g, presetKey: 'custom', edges: g.edges.filter((_, i) => i !== idx) }));
  };

  const draftFrom = graph.nodes.some((n) => n.id === graph.edgeDraft?.from) ? graph.edgeDraft.from : (graph.nodes[0]?.id || '');
  const draftTo = graph.nodes.some((n) => n.id === graph.edgeDraft?.to) ? graph.edgeDraft.to : (graph.nodes[1]?.id || graph.nodes[0]?.id || '');
  const draftW = Number.isFinite(graph.edgeDraft?.w) ? graph.edgeDraft.w : 1;
  const sameDraft = draftFrom === draftTo;

  /* ---------------------------- Rendu UI ---------------------------- */
  const targetOptions = graph.nodes.map((n) => n.id);
  const activePreset = graph.presetKey !== 'custom' ? GRAPH_PRESETS[graph.presetKey] : null;

  return (
    <div className="h-full pane-scroll p-3 space-y-3">
      <div className="flex items-center gap-2 flex-wrap">
        <select
          className="select flex-1 min-w-[170px]"
          value={GRAPH_PRESETS[graph.presetKey] ? graph.presetKey : 'custom'}
          onChange={(e) => { if (e.target.value === 'custom') patchGraph({}, true); else loadPreset(e.target.value); }}
          aria-label="Graphe prédéfini"
        >
          <option value="custom">Graphe personnalisé</option>
          {Object.entries(GRAPH_PRESETS).map(([k, p]) => <option key={k} value={k}>{p.label}</option>)}
        </select>
        <button type="button" className="btn btn-xs" onClick={() => loadPreset(GRAPH_PRESETS[graph.presetKey] ? graph.presetKey : 'td1-dijkstra')} title="Recharger le graphe prédéfini">
          <RotateCcw size={12} /> Réinitialiser
        </button>
        <button type="button" className="btn btn-xs" onClick={() => downloadCanvasPng(canvasRef.current, `ro-academy-graphe-${graph.presetKey || 'custom'}.png`)} title="Télécharger le graphe en PNG">
          <Download size={12} /> PNG
        </button>
      </div>

      {/* Paramètres de l'algorithme */}
      <div className="card p-3 space-y-2.5">
        <div className="flex flex-wrap items-end gap-2">
          <label className="flex-1 min-w-[150px]">
            <span className="lbl block mb-1">Algorithme</span>
            <select
              className="select w-full"
              value={algorithm}
              onChange={(e) => patchGraph({ algorithm: e.target.value }, false)}
              aria-label="Algorithme de graphe"
            >
              <option value="dijkstra">Dijkstra (poids ≥ 0)</option>
              <option value="bellman">Bellman-Ford (arcs, poids négatifs)</option>
              <option value="kruskal">Kruskal (arbre couvrant minimal)</option>
            </select>
          </label>
          {algorithm !== 'kruskal' && (
            <>
              <label className="min-w-[86px]">
                <span className="lbl block mb-1">Source</span>
                <select className="select w-full" value={sourceExists ? graph.sourceId : (graph.nodes[0]?.id || '')} onChange={(e) => patchGraph({ sourceId: e.target.value })} aria-label="Sommet source">
                  {graph.nodes.map((n) => <option key={n.id} value={n.id}>{n.id}</option>)}
                </select>
              </label>
              <label className="min-w-[104px]">
                <span className="lbl block mb-1">Cible (chemin)</span>
                <select className="select w-full" value={targetExists ? graph.targetId : ''} onChange={(e) => patchGraph({ targetId: e.target.value })} aria-label="Sommet cible pour mettre en évidence le chemin">
                  <option value="">Aucune</option>
                  {targetOptions.map((id) => <option key={id} value={id}>{id}</option>)}
                </select>
              </label>
            </>
          )}
          <label className="flex items-center gap-1.5 text-[12px] text-ink2 pb-1.5 cursor-pointer" title={algorithm === 'bellman' ? 'Bellman-Ford raisonne sur des arcs orientés' : 'Afficher les arêtes comme des arcs orientés'}>
            <input
              type="checkbox"
              checked={effectiveDirected}
              disabled={algorithm === 'bellman'}
              onChange={(e) => patchGraph({ directed: e.target.checked })}
            />
            Orienté
          </label>
        </div>
        {algorithm === 'kruskal' && (
          <p className="text-[11px] text-mut leading-relaxed">
            Kruskal ignore la source et l’orientation : il trie les arêtes par poids croissant et retient chaque arête qui relie deux composantes différentes.
          </p>
        )}
        {algorithm === 'bellman' && (
          <p className="text-[11px] text-mut leading-relaxed">
            Bellman-Ford relâche tous les arcs dans l’ordre de la liste, au plus n − 1 fois ; une passe supplémentaire sans changement confirme la stabilité.
          </p>
        )}
        {algorithm === 'dijkstra' && (
          <p className="text-[11px] text-mut leading-relaxed">
            Dijkstra exige des poids positifs ou nuls. Pour un poids négatif, choisissez Bellman-Ford.
          </p>
        )}
      </div>

      {/* Canvas */}
      <div ref={wrapRef} className="canvas-wrap" style={{ height: 400, cursor: dragRef.current ? 'grabbing' : 'grab' }}>
        <canvas
          ref={canvasRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          aria-label="Graphe interactif : sommets déplaçables et arêtes pondérées"
        />
      </div>

      {/* Édition des sommets */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button type="button" className="btn btn-xs" onClick={addNode}><Plus size={12} /> Ajouter un sommet</button>
        <button
          type="button"
          className="btn btn-xs"
          onClick={deleteSelectedNode}
          disabled={!graph.selectedNodeId || graph.nodes.length <= 2}
          style={!graph.selectedNodeId || graph.nodes.length <= 2 ? { opacity: 0.45, cursor: 'default' } : undefined}
          title="Cliquez d’abord sur un sommet du graphe pour le sélectionner"
        >
          <Trash2 size={12} /> {graph.selectedNodeId ? `Supprimer le sommet ${graph.selectedNodeId}` : 'Supprimer le sommet sélectionné'}
        </button>
        <span className="text-[10.5px] text-mut ml-auto">Glissez un sommet pour le déplacer · cliquez pour le sélectionner.</span>
      </div>

      {/* Ajout / liste des arêtes */}
      <div className="card p-3 space-y-2.5">
        <div>
          <div className="lbl mb-1.5">Ajouter une arête</div>
          <div className="flex flex-wrap items-end gap-1.5">
            <label>
              <span className="block text-[10px] text-mut mb-0.5">De</span>
              <select className="select w-[70px]" value={draftFrom} onChange={(e) => patchGraph({ edgeDraft: { ...graph.edgeDraft, from: e.target.value, to: draftTo, w: draftW } })} aria-label="Sommet de départ de la nouvelle arête">
                {graph.nodes.map((n) => <option key={n.id} value={n.id}>{n.id}</option>)}
              </select>
            </label>
            <span className="text-mut text-[12px] pb-2">{effectiveDirected ? '→' : '—'}</span>
            <label>
              <span className="block text-[10px] text-mut mb-0.5">Vers</span>
              <select className="select w-[70px]" value={draftTo} onChange={(e) => patchGraph({ edgeDraft: { ...graph.edgeDraft, from: draftFrom, to: e.target.value, w: draftW } })} aria-label="Sommet d’arrivée de la nouvelle arête">
                {graph.nodes.map((n) => <option key={n.id} value={n.id}>{n.id}</option>)}
              </select>
            </label>
            <label>
              <span className="block text-[10px] text-mut mb-0.5">Poids</span>
              <input
                className="input w-[72px]"
                type="number"
                step="any"
                value={draftW}
                onChange={(e) => { const n = parseNum(e.target.value); patchGraph({ edgeDraft: { ...graph.edgeDraft, from: draftFrom, to: draftTo, w: Number.isFinite(n) ? n : 0 } }); }}
                aria-label="Poids de la nouvelle arête"
              />
            </label>
            <button type="button" className="btn btn-primary btn-xs" onClick={addEdge} disabled={sameDraft || !graph.nodes.length} style={sameDraft || !graph.nodes.length ? { opacity: 0.5, cursor: 'default' } : undefined} title={sameDraft ? 'Choisissez deux sommets différents' : 'Ajouter une arête pondérée'}>
              <Plus size={12} /> Ajouter
            </button>
          </div>
          {sameDraft && <p className="text-[10.5px] text-mut mt-1.5">Choisissez deux sommets différents pour créer une arête.</p>}
        </div>

        <div>
          <div className="lbl mb-1.5">Arêtes ({graph.edges.length}) · cliquez sur × pour supprimer</div>
          <div className="flex flex-wrap gap-1.5 max-h-[110px] overflow-y-auto">
            {graph.edges.length === 0 && <span className="text-[11.5px] text-mut">Aucune arête.</span>}
            {graph.edges.map((e, i) => (
              <span key={i} className="chip" style={{ gap: 4 }}>
                <span className="font-mono">{e.from}{effectiveDirected ? '→' : '–'}{e.to}</span>
                <span className="opacity-50">·</span>
                <span className="font-mono">{fmtGraphDist(Number(e.w))}</span>
                <button type="button" onClick={() => removeEdge(i)} className="inline-flex items-center ml-0.5 opacity-60 hover:opacity-100" title="Supprimer cette arête" aria-label={`Supprimer l’arête ${e.from} ${e.to}`}>
                  <X size={11} />
                </button>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Résultats */}
      <div className="card p-3 space-y-2.5">
        {!result?.ok && (
          <div className="answer-box" style={{ borderColor: 'color-mix(in srgb, var(--c-bad) 45%, transparent)', background: 'color-mix(in srgb, var(--c-bad) 7%, transparent)' }}>
            <div className="text-[12.5px] font-bold flex items-center gap-1.5" style={{ color: 'var(--c-bad)' }}>
              <AlertTriangle size={14} /> Impossible d’appliquer cet algorithme
            </div>
            <p className="text-[12px] text-ink2 mt-1 leading-relaxed">{result?.error || 'Vérifiez le graphe (sommet source, poids des arêtes).'}</p>
          </div>
        )}

        {result?.ok && algorithm === 'dijkstra' && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip chip-accent"><Network size={11} /> Dijkstra depuis {graph.sourceId}</span>
              {result.unreachable.length > 0 && <span className="chip">Non atteignables : {result.unreachable.join(', ')}</span>}
            </div>
            <div>
              <div className="lbl mb-1.5">Distances définitives</div>
              <div className="flex flex-wrap gap-1.5">
                {graph.nodes.map((n) => (
                  <span key={n.id} className="chip" style={{ fontFamily: 'var(--font-mono)' }}>
                    {n.id} : {fmtGraphDist(result.dist[n.id])}
                  </span>
                ))}
              </div>
            </div>
            <div className="text-[12.5px] text-ink2 leading-relaxed">
              <span className="font-semibold text-ink">Ordre de traitement :</span>{' '}
              <span className="font-mono" style={{ color: 'var(--c-accent)' }}>{result.order.join(' → ')}</span>
            </div>
            <div className="text-[12.5px] text-ink2 leading-relaxed">
              {graph.targetId ? (
                path.length > 0 ? (
                  <>
                    <span className="font-semibold text-ink">Plus court chemin :</span>{' '}
                    <span className="font-mono font-bold" style={{ color: 'var(--c-accent2)' }}>{path.join(' → ')}</span>
                    {' '}· poids = <span className="font-mono font-bold" style={{ color: 'var(--c-accent2)' }}>{fmtGraphDist(result.dist[graph.targetId])}</span>
                  </>
                ) : (
                  <span>Aucun chemin de {graph.sourceId} vers {graph.targetId} (sommet non atteignable).</span>
                )
              ) : (
                <span className="text-mut">Choisissez une cible pour mettre en évidence le plus court chemin (l’arbre vert reste affiché).</span>
              )}
            </div>
            <details className="text-[12px]">
              <summary className="cursor-pointer font-semibold text-ink2 select-none">Détail des étapes ({result.steps.length})</summary>
              <div className="overflow-x-auto rounded-lg border border-line mt-2">
                <table className="tbl">
                  <thead><tr><th>Étape</th><th>Traité</th><th>Mises à jour</th></tr></thead>
                  <tbody>
                    {result.steps.map((s, i) => (
                      <tr key={i}>
                        <td>{i + 1}</td>
                        <td>{s.current}</td>
                        <td style={{ textAlign: 'left' }}>{s.updates.length ? s.updates.map((u) => `${u.from}→${u.to} = ${fmtGraphDist(u.new)}`).join(' · ') : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </>
        )}

        {result?.ok && algorithm === 'bellman' && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip chip-accent"><Network size={11} /> Bellman-Ford depuis {graph.sourceId}</span>
              {result.stable && !result.negativeCycle && <span className="chip" style={{ color: 'var(--c-good)', borderColor: 'color-mix(in srgb, var(--c-good) 35%, transparent)' }}><CheckCircle2 size={11} /> Stable</span>}
              {result.negativeCycle && <span className="chip" style={{ color: 'var(--c-bad)', borderColor: 'color-mix(in srgb, var(--c-bad) 35%, transparent)' }}><AlertTriangle size={11} /> Cycle de poids négatif</span>}
            </div>
            {result.negativeCycle ? (
              <p className="text-[12.5px] text-ink2 leading-relaxed">
                Un cycle de poids négatif accessible depuis {graph.sourceId} a été détecté : les plus courts chemins ne sont pas bien définis (on peut diminuer le poids indéfiniment).
              </p>
            ) : (
              <>
                <div>
                  <div className="lbl mb-1.5">Distances finales</div>
                  <div className="flex flex-wrap gap-1.5">
                    {graph.nodes.map((n) => (
                      <span key={n.id} className="chip" style={{ fontFamily: 'var(--font-mono)' }}>
                        {n.id} : {fmtGraphDist(result.dist[n.id])}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="text-[12.5px] text-ink2 leading-relaxed">
                  {graph.targetId ? (
                    path.length > 0 ? (
                      <>
                        <span className="font-semibold text-ink">Plus court chemin :</span>{' '}
                        <span className="font-mono font-bold" style={{ color: 'var(--c-accent2)' }}>{path.join(' → ')}</span>
                        {' '}· poids = <span className="font-mono font-bold" style={{ color: 'var(--c-accent2)' }}>{fmtGraphDist(result.dist[graph.targetId])}</span>
                      </>
                    ) : (
                      <span>Aucun chemin de {graph.sourceId} vers {graph.targetId}.</span>
                    )
                  ) : (
                    <span className="text-mut">Choisissez une cible pour afficher le chemin (l’arbre des prédécesseurs est en vert).</span>
                  )}
                </div>
                {result.unreachable.length > 0 && <span className="chip">Non atteignables : {result.unreachable.join(', ')}</span>}
              </>
            )}
            <details className="text-[12px]" open>
              <summary className="cursor-pointer font-semibold text-ink2 select-none">Tableau des passes ({result.passes.length - 1} passes + départ)</summary>
              <div className="overflow-x-auto rounded-lg border border-line mt-2">
                <table className="tbl">
                  <thead>
                    <tr>
                      <th>Passe</th>
                      {graph.nodes.map((n) => <th key={n.id}>{n.id}</th>)}
                      <th>Mises à jour</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.passes.map((p) => (
                      <tr key={p.pass} className={p.updates?.length ? '' : ''}>
                        <td>{p.pass === 0 ? 'Départ' : p.verification ? `${p.pass} (vérif.)` : p.pass}</td>
                        {graph.nodes.map((n) => <td key={n.id}>{fmtGraphDist(p.dist[n.id])}</td>)}
                        <td>{p.updates?.length ? p.updates.map((u) => `${u.from}→${u.to}`).join(', ') : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </>
        )}

        {result?.ok && algorithm === 'kruskal' && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip chip-accent"><Network size={11} /> Kruskal</span>
              <span className="chip" style={{ fontFamily: 'var(--font-mono)' }}>Poids total : {fmtGraphDist(result.total)}</span>
              <span className="chip" style={{ fontFamily: 'var(--font-mono)' }}>{result.edgeCount} arête{result.edgeCount > 1 ? 's' : ''} · {result.nodeCount} sommets</span>
              {result.connected
                ? <span className="chip" style={{ color: 'var(--c-good)', borderColor: 'color-mix(in srgb, var(--c-good) 35%, transparent)' }}><CheckCircle2 size={11} /> Connexe · n − 1 arêtes</span>
                : <span className="chip" style={{ color: 'var(--c-bad)', borderColor: 'color-mix(in srgb, var(--c-bad) 35%, transparent)' }}><AlertTriangle size={11} /> Graphe non connexe (forêt)</span>}
            </div>
            {!result.connected && (
              <p className="text-[12px] text-ink2 leading-relaxed">
                Le graphe n’est pas connexe : Kruskal produit une forêt couvrante minimale avec {result.components.length} composantes. Ajoutez des arêtes pour relier tous les sommets.
              </p>
            )}
            <div className="overflow-x-auto rounded-lg border border-line">
              <table className="tbl">
                <thead>
                  <tr><th>N°</th><th>Arête</th><th>Poids</th><th>Composantes</th><th>Décision</th><th>Cumulé</th></tr>
                </thead>
                <tbody>
                  {result.rows.map((r, i) => (
                    <tr key={i} className={r.accepted ? '' : ''}>
                      <td>{i + 1}</td>
                      <td>{r.edge.from} – {r.edge.to}</td>
                      <td>{fmtGraphDist(r.w)}</td>
                      <td>{r.beforeCount} → {r.afterCount}</td>
                      <td style={{ color: r.accepted ? 'var(--c-good)' : 'var(--c-mut)', fontWeight: r.accepted ? 700 : 500 }}>
                        {r.accepted ? 'Retenue' : 'Rejetée'}
                      </td>
                      <td>{fmtGraphDist(r.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[11.5px] text-mut leading-relaxed">
              Arêtes retenues : {result.selected.map((e) => `${e.from}–${e.to} (${fmtGraphDist(e.w)})`).join(', ') || '—'}.
            </p>
          </>
        )}

        {activePreset && <p className="text-[11.5px] text-mut border-t border-line pt-2">Jeu de données : {activePreset.label}.</p>}
      </div>
    </div>
  );
}
