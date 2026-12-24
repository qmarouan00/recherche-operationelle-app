#!/usr/bin/env node
/* Validation éditoriale et numérique de RO Academy.
 * Usage : npm run check
 */
import { CHAPTERS, PILLARS, SECTIONS, searchChapters, getPillar } from '../src/data/index.js';
import { renderMarkdown } from '../src/lib/markdown.js';
import { solveSimplex, buildDual, checkComplementarity, solvePlan2D } from '../src/lib/lp.js';
import { GRAPH_PRESETS, solveGraphPreset } from '../src/lib/graph.js';
import { PLAN_PRESETS, SIMPLEX_PRESETS, DUAL_PRESETS, COMP_PRESETS } from '../src/data/presets.js';

let errors = 0;
let checks = 0;
function ok(cond, msg) {
  checks++;
  if (!cond) {
    errors++;
    console.error('  ✗ ' + msg);
  }
}
function near(a, b, tol = 1e-6) {
  return Number.isFinite(a) && Math.abs(a - b) <= tol;
}
function section(title) {
  console.log('\n' + title);
}

/* ---------- 1. Structure ---------- */
section('Structure des chapitres');
ok(CHAPTERS.length === 9, `9 chapitres attendus, trouvé ${CHAPTERS.length}`);
ok(PILLARS.length === 5, `5 piliers attendus, trouvé ${PILLARS.length}`);
const allPillarChapters = PILLARS.flatMap((p) => p.chapters);
ok(allPillarChapters.length === 9 && new Set(allPillarChapters).size === 9, 'chaque chapitre appartient à un seul pilier');
ok(new Set(CHAPTERS.map((c) => c.id)).size === 9, 'identifiants de chapitres uniques');
ok(new Set(CHAPTERS.map((c) => c.number)).size === 9, 'numéros de chapitres uniques');

const CALLOUT_OPEN = /^:::(def|exam|methode|piege|eco|note)(?:\s+.*)?$/;

for (const ch of CHAPTERS) {
  const tag = `ch${ch.number}`;
  ok(typeof ch.title === 'string' && ch.title.length > 5, `${tag} : titre`);
  ok(typeof ch.subtitle === 'string' && ch.subtitle.length > 5, `${tag} : sous-titre`);
  ok(typeof ch.description === 'string' && ch.description.length > 20, `${tag} : description`);
  ok(typeof ch.duration === 'string' && ch.duration.length > 0, `${tag} : durée`);
  ok(typeof ch.source === 'string' && ch.source.length > 0, `${tag} : source`);
  ok(typeof ch.noteTemplate === 'string' && ch.noteTemplate.length > 20, `${tag} : modèle de fiche`);
  const pillar = getPillar(ch.pillarId);
  ok(!!pillar && pillar.chapters.includes(ch.id), `${tag} : pilier ${ch.pillarId} cohérent`);
  ok(pillar && pillar.chapters[pillar.chapters.indexOf(ch.id)] === ch.id, `${tag} : ordre dans le pilier`);

  for (const sec of ['essentiel', 'details']) {
    ok(typeof ch[sec] === 'string' && ch[sec].length > 200, `${tag} : section ${sec} non vide`);
  }
  ok(Array.isArray(ch.exercices) && ch.exercices.length >= 2, `${tag} : au moins 2 exercices`);
  ok(new Set(ch.exercices.map((e) => e.id)).size === ch.exercices.length, `${tag} : identifiants d’exercices uniques`);

  // Tous les textes rendus : callouts, KaTeX, structure des exercices
  const sources = [
    ['noteTemplate', ch.noteTemplate],
    ['essentiel', ch.essentiel],
    ['details', ch.details],
    ...ch.exercices.flatMap((ex) => [
      [`${ex.id}.statement`, ex.statement],
      [`${ex.id}.answer`, ex.answer],
      ...ex.solution.map((s, i) => [`${ex.id}.solution[${i}]`, s.body]),
    ]),
  ];

  for (const [label, src] of sources) {
    ok(typeof src === 'string' && src.trim().length > 0, `${tag} ${label} : contenu vide`);
    if (typeof src !== 'string') continue;

    // Callouts : uniquement les six types, blocs équilibrés
    const lines = src.split('\n');
    let depth = 0;
    let badCallout = false;
    for (const line of lines) {
      const t = line.trim();
      if (t.startsWith(':::')) {
        if (CALLOUT_OPEN.test(t)) depth++;
        else if (t === ':::') depth--;
        else badCallout = true;
        if (depth < 0) badCallout = true;
      }
    }
    ok(!badCallout, `${tag} ${label} : callout non reconnu ou fermeture orpheline`);
    ok(depth === 0, `${tag} ${label} : callouts non équilibrés (profondeur ${depth})`);

    const html = renderMarkdown(src);
    ok(html.length > 20, `${tag} ${label} : rendu markdown vide`);
    ok(!html.includes('katex-error'), `${tag} ${label} : erreur KaTeX`);
    ok(!html.includes('math-error'), `${tag} ${label} : erreur de rendu mathématique`);
    ok(!src.includes('${'), `${tag} ${label} : interpolation accidentelle \${…} dans String.raw`);
    ok(!/`/.test(src), `${tag} ${label} : backtick interdit dans les contenus String.raw`);
  }

  for (const ex of ch.exercices) {
    ok(typeof ex.title === 'string' && ex.title.length > 5, `${tag}/${ex.id} : titre`);
    ok(typeof ex.source === 'string' && ex.source.length > 0, `${tag}/${ex.id} : source`);
    ok(Array.isArray(ex.tags) && ex.tags.length > 0, `${tag}/${ex.id} : tags`);
    ok(typeof ex.difficulty === 'string' && ex.difficulty.length > 0, `${tag}/${ex.id} : difficulté`);
    ok(Array.isArray(ex.solution) && ex.solution.length >= 2, `${tag}/${ex.id} : étapes de solution`);
    for (const [i, s] of ex.solution.entries()) {
      ok(typeof s.title === 'string' && s.title.length > 0, `${tag}/${ex.id} solution[${i}] : titre`);
      ok(typeof s.body === 'string' && s.body.length > 20, `${tag}/${ex.id} solution[${i}] : corps`);
    }
    ok(typeof ex.answer === 'string' && ex.answer.length > 10, `${tag}/${ex.id} : réponse finale`);
    if (ex.canvas) {
      const { tab, preset, sub } = ex.canvas;
      ok(['plan', 'graph', 'calculs'].includes(tab), `${tag}/${ex.id} : onglet canvas inconnu (${tab})`);
      if (tab === 'plan') ok(!!PLAN_PRESETS[preset], `${tag}/${ex.id} : preset plan inconnu (${preset})`);
      if (tab === 'graph') ok(!!GRAPH_PRESETS[preset], `${tag}/${ex.id} : preset graphe inconnu (${preset})`);
      if (tab === 'calculs') {
        if (sub === 'dual') ok(!!DUAL_PRESETS[preset], `${tag}/${ex.id} : preset dual inconnu (${preset})`);
        else if (sub === 'ecarts') ok(!!COMP_PRESETS[preset], `${tag}/${ex.id} : preset écarts inconnu (${preset})`);
        else ok(!!SIMPLEX_PRESETS[preset], `${tag}/${ex.id} : preset simplexe inconnu (${preset})`);
      }
      if (ex.canvas.planPreset) ok(!!PLAN_PRESETS[ex.canvas.planPreset], `${tag}/${ex.id} : planPreset inconnu (${ex.canvas.planPreset})`);
    }
  }
}

/* ---------- 2. Recherche ---------- */
section('Recherche');
ok(searchChapters('simplexe').length >= 2, 'recherche « simplexe » : plusieurs chapitres');
ok(searchChapters('kruskal').some((r) => r.chapterId === 'ch8'), 'recherche « kruskal » trouve ch8');
ok(searchChapters('dualite').some((r) => r.chapterId === 'ch5'), 'recherche sans accent « dualite » trouve ch5');
ok(searchChapters('').length === 0, 'recherche vide : aucun résultat');
ok(searchChapters('zzzzintrouvable').length === 0, 'recherche absente : aucun résultat');

/* ---------- 3. Solveur graphique 2D ---------- */
section('Presets Plan 2D');
const planExpected = {
  'cours-unique': [3, 3, 15],
  'cours-multiples': [4.5, 0, 18],
  'td2-a1': [0.6, 1.2, -2.4],
  'td2-a3': [1, 5, 13],
  'examen-1': [50, 15, 3450],
  'examen-2': [2, 5, 31],
  'ch1-ex1': [2, 6, 36],
};
for (const [key, p] of Object.entries(PLAN_PRESETS)) {
  const r = solvePlan2D(p);
  ok(r && ['optimal', 'optimal-unbounded-region', 'infeasible', 'unbounded'].includes(r.status), `plan ${key} : statut valide`);
  if (planExpected[key]) {
    const [x, y, z] = planExpected[key];
    ok(r.optimum && near(r.optimum.x, x, 1e-6) && near(r.optimum.y, y, 1e-6) && near(r.optimum.z, z, 1e-6), `plan ${key} : optimum attendu (${x}; ${y}), Z=${z}`);
  }
  if (key === 'cours-multiples') ok(r.optimum?.multiple === true, 'plan cours-multiples : infinité de solutions');
  if (key === 'cours-non-borne') ok(r.status === 'unbounded', 'plan cours-non-borne : non borné');
  if (key === 'cours-infeasible' || key === 'td2-a4') ok(r.status === 'infeasible', `plan ${key} : infaisable`);
  if (key === 'examen-1') ok(r.vertices.length === 5, 'plan examen-1 : 5 sommets');
  if (key === 'examen-2') ok(r.vertices.length === 5, 'plan examen-2 : 5 sommets');
}
const ex1 = PLAN_PRESETS['examen-1'];
ok(ex1.constraints.length === 5, 'preset examen-1 : 5 contraintes (3 capacités + 2 logiques)');

/* ---------- 4. Simplexe ---------- */
section('Presets Simplexe');
const simplexExpected = {
  'ro04-exemple': ['optimal', [3, 3], 15],
  'ro04-grandm1': ['optimal', [0, 9], 18],
  'ro04-grandm2': ['infeasible', null, null],
  'ro04-non-borne': ['unbounded', null, null],
  'ro04-degenere': ['optimal', [3, 3], 15],
  'td3-ex1': ['optimal', [5, 0, 2.5], 15],
  'td3-ex2': ['optimal', [0.6, 2.4], -6.6],
  'td3-ex3': ['optimal', [4.5, 0], 18],
  'td3-ex4': ['optimal', [5, 5], 25],
  'td4-ex4-dual': ['optimal', [3 / 11, 1 / 11, 0], 10],
  'td4-ex2-dual': ['optimal', [0, 0.25, 1.25], 5.25],
  'examen-2': ['optimal', [2, 5], 31],
  'ro05-ecarts': ['optimal', [2, 0, 8], 280],
};
for (const [key, p] of Object.entries(SIMPLEX_PRESETS)) {
  const r = solveSimplex(p);
  ok(r && r.ok !== false, `simplexe ${key} : résolution sans erreur`);
  const exp = simplexExpected[key];
  if (exp) {
    const [status, x, Z] = exp;
    ok(r.status === status, `simplexe ${key} : statut ${status} (obtenu ${r.status})`);
    if (x) {
      ok(r.x && r.x.length === x.length && r.x.every((v, i) => near(v, x[i], 1e-6)), `simplexe ${key} : x attendu (${x.join(', ')})`);
      ok(near(r.Z, Z, 1e-6), `simplexe ${key} : Z attendu ${Z} (obtenu ${r.Z})`);
    }
  }
  ok(Array.isArray(r.tableaux) && r.tableaux.length >= 1, `simplexe ${key} : tableaux présents`);
  for (const [i, t] of r.tableaux.entries()) {
    ok(Array.isArray(t.objPairs) && t.objPairs.length === t.colNames.length + 1, `simplexe ${key} tableau ${i} : objPairs alignés sur colNames + RHS`);
    ok(t.rows.every((row) => row.length === t.colNames.length + 1), `simplexe ${key} tableau ${i} : lignes alignées sur colNames + RHS`);
    ok(Array.isArray(t.ratios), `simplexe ${key} tableau ${i} : ratios présents`);
  }
  if (key === 'td3-ex3') ok(r.multiple === true, 'simplexe td3-ex3 : infinité de solutions optimales');
  if (key === 'examen-2') {
    const final = r.tableaux[r.tableaux.length - 1];
    ok(final.objPairs.slice(0, 5).every((p) => p.a <= 1e-9 && p.b <= 1e-9), 'simplexe examen-2 : coefficients finaux ≤ 0');
    ok(near(r.slacks.e1, 1, 1e-6), 'simplexe examen-2 : e1 = 1');
    ok(near(r.Z, 31, 1e-6), 'simplexe examen-2 : Z = 31');
  }
}

/* ---------- 5. Dualité ---------- */
section('Presets Dual');
for (const [key, p] of Object.entries(DUAL_PRESETS)) {
  const d = buildDual(p.primal);
  ok(d && Array.isArray(d.c) && Array.isArray(d.constraints), `dual ${key} : construction valide`);
  ok(d.c.length === p.primal.constraints.length, `dual ${key} : une variable duale par contrainte primale`);
  ok(d.constraints.length === p.primal.c.length, `dual ${key} : une contrainte duale par variable primale`);
  ok(d.constraints.every((con) => con.a.length === d.c.length), `dual ${key} : dimensions des contraintes duales`);
}
const dP1 = buildDual(DUAL_PRESETS['td4-ex1-p1'].primal);
const dP2 = buildDual(DUAL_PRESETS['td4-ex1-p2'].primal);
ok(dP1.sense === 'max' && dP2.sense === 'min', 'TD4 Ex1 : P1 min → dual max, P2 max → dual min');
ok(near(dP1.c[0], 100000, 0) && near(dP2.c[0], 10, 0), 'TD4 Ex1 : les deux programmes sont bien duals l’un de l’autre');
const dRo = buildDual(DUAL_PRESETS['ro05-ex'].primal);
ok(dRo.sense === 'min' && dRo.c.join(',') === '48,20,8', 'RO_05 : dual min avec second membre (48, 20, 8)');

/* ---------- 6. Écarts complémentaires ---------- */
section('Presets Écarts complémentaires');
for (const [key, p] of Object.entries(COMP_PRESETS)) {
  const r = checkComplementarity(p);
  ok(r.ok === true, `écarts ${key} : calcul sans erreur`);
  ok(r.feasX && r.feasY, `écarts ${key} : x et y réalisables`);
  const sumProd = r.prodS.reduce((a, b) => a + b, 0) + r.prodE.reduce((a, b) => a + b, 0);
  if (key === 'td4-ex3-nonopt') {
    ok(r.optimal === false, 'écarts td4-ex3-nonopt : couple non optimal');
    ok(Math.abs(r.gap + 4) < 1e-6, 'écarts td4-ex3-nonopt : écart w − z = −4');
    ok(sumProd > 1e-6, 'écarts td4-ex3-nonopt : au moins un produit strictement positif');
    ok(Math.abs(Math.abs(r.gap) - sumProd) < 1e-6, 'écarts td4-ex3-nonopt : |w − z| = somme des produits');
  } else {
    ok(r.optimal === true, `écarts ${key} : couple optimal`);
    ok(Math.abs(r.gap) < 1e-6, `écarts ${key} : écart de dualité nul`);
    ok(sumProd < 1e-6, `écarts ${key} : tous les produits sont nuls`);
  }
}

/* ---------- 7. Graphes ---------- */
section('Presets Graphes');
const gd = solveGraphPreset('td1-dijkstra');
ok(gd.ok && gd.order.join('') === 'SBACDET', 'Dijkstra : ordre S,B,A,C,D,E,T');
ok(['S', 'A', 'B', 'C', 'D', 'E', 'T'].every((id) => near(gd.dist[id], { S: 0, A: 3, B: 2, C: 8, D: 10, E: 13, T: 15 }[id], 1e-9)), 'Dijkstra : distances définitives');
ok(gd.steps.length === 7, 'Dijkstra : 7 étapes de traitement');
const gb = solveGraphPreset('td2-bellman');
ok(gb.ok && ['S', 'A', 'B', 'C', 'D'].every((id) => near(gb.dist[id], { S: 0, A: 5, B: 3, C: 6, D: 8 }[id], 1e-9)), 'Bellman-Ford : distances finales (0, 5, 3, 6, 8)');
ok(gb.passes.length === 6 && gb.stable === true && gb.negativeCycle === false, 'Bellman-Ford : 4 passes + stabilité (5 passes enregistrées après départ)');
ok(gb.passes[1].updates.length === 2 && near(gb.dist.B, 3, 1e-9), 'Bellman-Ford : passe 1 met à jour S→B et S→A');
ok(gb.passes[4].dist.D === 8, 'Bellman-Ford : D = 8 à la passe 4');
const gk = solveGraphPreset('td2-kruskal');
ok(gk.ok && near(gk.total, 39, 1e-9), 'Kruskal : poids total 39');
ok(gk.selected.length === 6, 'Kruskal : 6 arêtes retenues');
ok(gk.connected === true, 'Kruskal : arbre couvrant connexe');
ok(gk.rows.filter((r) => r.accepted).map((r) => `${r.edge.from}${r.edge.to}`).join(',') === 'AD,CE,DF,AB,BE,EG', 'Kruskal : arêtes AD, CE, DF, AB, BE, EG');
ok(Object.keys(GRAPH_PRESETS).every((k) => solveGraphPreset(k).ok), 'tous les presets graphes se résolvent');
for (const [key, p] of Object.entries(GRAPH_PRESETS)) {
  ok(p.nodes.length >= 2 && p.nodes.every((n) => typeof n.id === 'string' && Number.isFinite(n.x) && Number.isFinite(n.y)), `graphe ${key} : nœuds valides`);
  ok(p.edges.every((e) => p.nodes.some((n) => n.id === e.from) && p.nodes.some((n) => n.id === e.to) && Number.isFinite(Number(e.w))), `graphe ${key} : arêtes valides`);
}

/* ---------- 8. Contrôles ciblés de contenu ---------- */
section('Contrôles ciblés de contenu');
const ch8 = CHAPTERS.find((c) => c.id === 'ch8');
const ch9 = CHAPTERS.find((c) => c.id === 'ch9');
ok(ch8.exercices.length === 5, 'ch8 : 5 exercices (vocabulaire, relâchement, Dijkstra, Bellman-Ford, Kruskal)');
ok(ch8.exercices.find((e) => e.id === 'ch8-ex3')?.canvas?.preset === 'td1-dijkstra', 'ch8 : canvas Dijkstra');
ok(ch8.exercices.find((e) => e.id === 'ch8-ex4')?.canvas?.preset === 'td2-bellman', 'ch8 : canvas Bellman-Ford');
ok(ch8.exercices.find((e) => e.id === 'ch8-ex5')?.canvas?.preset === 'td2-kruskal', 'ch8 : canvas Kruskal');
ok(ch9.exercices.length === 3, 'ch9 : 2 exercices officiels + 1 problème de révision');
ok(/HORS sujet/i.test(ch9.exercices[2].title), 'ch9 : problème 3 signalé hors sujet');
ok(ch9.exercices[0].canvas?.preset === 'examen-1', 'ch9 : canvas Exercice I');
ok(ch9.exercices[1].canvas?.preset === 'examen-2', 'ch9 : canvas Exercice II');
ok(ch9.exercices[1].canvas?.planPreset === 'examen-2', 'ch9 : canvas plan Exercice II');
ok(/seulement|s’arrête à|s'arrête à/i.test(ch9.exercices[0].statement + ch9.exercices[0].solution.map((s) => s.body).join(' ')), 'ch9 : Exercice I présenté comme formulation seule');
for (const ch of CHAPTERS) {
  for (const ex of ch.exercices) {
    if (ex.canvas?.tab === 'calculs' && ex.canvas.preset === 'examen-2') {
      ok(/tableau/i.test(ex.statement), 'ch9 : Exercice II mentionne le tableau');
    }
  }
}
ok(SECTIONS.length === 3, '3 sections obligatoires');

/* ---------- Bilan ---------- */
if (errors === 0) {
  console.log(`\n✅ Validation réussie : ${checks} contrôles passés, 0 erreur.`);
  process.exit(0);
} else {
  console.error(`\n❌ Validation échouée : ${errors} erreur(s) sur ${checks} contrôles.`);
  process.exit(1);
}
