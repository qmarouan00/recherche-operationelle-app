/* ------------------------------------------------------------------ *
 *  Jeux de données prêts à l'emploi pour le canvas, le simplexe,     *
 *  le dual et les écarts complémentaires.                           *
 * ------------------------------------------------------------------ */

export const PLAN_PRESETS = {
  'cours-unique': {
    label: 'Cours RO_02 — maximum unique',
    objective: { sense: 'max', c1: 3, c2: 2 },
    constraints: [
      { a: 2, b: 1, op: '<=', c: 9 },
      { a: 1, b: 2, op: '<=', c: 9 },
    ],
    note: 'Maximum unique en (3 ; 3), Z = 15.',
  },
  'cours-multiples': {
    label: 'Cours RO_02 — infinité de solutions optimales',
    objective: { sense: 'max', c1: 4, c2: 2 },
    constraints: [
      { a: 2, b: 1, op: '<=', c: 9 },
      { a: 1, b: 2, op: '<=', c: 9 },
    ],
    note: 'Tout le segment [(3 ; 3) ; (4,5 ; 0)] est optimal, Z = 18.',
  },
  'cours-non-borne': {
    label: 'Cours RO_02 — solution non bornée',
    objective: { sense: 'max', c1: 3, c2: 2 },
    constraints: [
      { a: 2, b: 1, op: '>=', c: 9 },
      { a: 1, b: 2, op: '>=', c: 9 },
    ],
    note: 'La région est non bornée et Z croît indéfiniment (RO_02, exemple 3).',
  },
  'cours-infeasible': {
    label: 'Cours RO_02 — problème non réalisable',
    objective: { sense: 'max', c1: 3, c2: 2 },
    constraints: [
      { a: 2, b: 1, op: '<=', c: 4 },
      { a: 1, b: 2, op: '>=', c: 9 },
    ],
    note: 'Aucun point ne vérifie simultanément les deux contraintes.',
  },
  'td2-a1': {
    label: 'TD2 A.1 — changements de signe',
    objective: { sense: 'max', c1: -2, c2: -1 },
    constraints: [
      { a: -3, b: -1, op: '<=', c: -3 },
      { a: -4, b: -3, op: '<=', c: -6 },
      { a: -1, b: -2, op: '<=', c: -3 },
    ],
    note: 'Maximum en (0,6 ; 1,2), Z = −2,4.',
  },
  'td2-a3': {
    label: 'TD2 A.3 — minimum',
    objective: { sense: 'min', c1: 3, c2: 2 },
    constraints: [
      { a: 5, b: 1, op: '>=', c: 10 },
      { a: 1, b: 1, op: '>=', c: 6 },
      { a: 1, b: 4, op: '>=', c: 12 },
    ],
    note: 'Minimum en (1 ; 5), Z = 13.',
  },
  'examen-1': {
    label: 'Examen 2026 — Exercice I (chaises et tables)',
    objective: { sense: 'max', c1: 45, c2: 80 },
    constraints: [
      { a: 2, b: 4, op: '<=', c: 160 },
      { a: 3, b: 2, op: '<=', c: 180 },
      { a: 1, b: 3, op: '<=', c: 120 },
      { a: -1, b: 0, op: '<=', c: -10 },
      { a: -2, b: 1, op: '<=', c: 0 },
    ],
    note: 'Maximum en (50 ; 15), Z = 3450. Les contraintes x1 ≥ 10 et x2 ≤ 2x1 sont écrites −x1 ≤ −10 et −2x1 + x2 ≤ 0 pour le solveur.',
  },
  'examen-2': {
    label: 'Examen 2026 — Exercice II',
    objective: { sense: 'max', c1: 3, c2: 5 },
    constraints: [
      { a: 2, b: 1, op: '<=', c: 10 },
      { a: 1, b: 2, op: '<=', c: 12 },
      { a: 1, b: 1, op: '<=', c: 7 },
    ],
    note: 'Maximum en (2 ; 5), Z = 31.',
  },
  'ch1-ex1': {
    label: 'Cours RO_01 Ex.1 — atelier (produits A et B)',
    objective: { sense: 'max', c1: 3, c2: 5 },
    constraints: [
      { a: 1, b: 0, op: '<=', c: 4 },
      { a: 0, b: 2, op: '<=', c: 12 },
      { a: 3, b: 2, op: '<=', c: 18 },
    ],
    note: 'Maximum en (2 ; 6), Z = 36.',
  },
  'td2-a4': {
    label: 'TD2 A.4 — infaisable',
    objective: { sense: 'max', c1: 3, c2: 2 },
    constraints: [
      { a: -2, b: 3, op: '<=', c: 9 },
      { a: 3, b: 2, op: '<=', c: -20 },
    ],
    note: 'Les deux demi-plans ne se rencontrent jamais dans le quadrant positif.',
  },
};

export const SIMPLEX_PRESETS = {
  'ro04-exemple': {
    label: 'RO_04 — exemple du cours',
    source: 'RO_04 · Simplexe',
    sense: 'max',
    c: [3, 2],
    constraints: [
      { a: [2, 1], op: '<=', b: 9 },
      { a: [1, 2], op: '<=', b: 9 },
    ],
  },
  'ro04-grandm1': {
    label: 'RO_04 — Grand M, exemple 1',
    source: 'RO_04 · Méthode du grand M',
    sense: 'max',
    c: [3, 2],
    constraints: [
      { a: [2, 1], op: '<=', b: 9 },
      { a: [1, 2], op: '>=', b: 9 },
    ],
  },
  'ro04-grandm2': {
    label: 'RO_04 — Grand M, exemple 2 (infaisable)',
    source: 'RO_04 · Méthode du grand M',
    sense: 'max',
    c: [3, 2],
    constraints: [
      { a: [2, 1], op: '<=', b: 4 },
      { a: [1, 2], op: '>=', b: 9 },
    ],
  },
  'ro04-non-borne': {
    label: 'RO_04 — cas non borné',
    source: 'RO_04 · Cas 4',
    sense: 'max',
    c: [3, 2],
    constraints: [
      { a: [2, 1], op: '>=', b: 9 },
      { a: [1, 2], op: '>=', b: 9 },
    ],
  },
  'ro04-degenere': {
    label: 'RO_04 — cas dégénéré',
    source: 'RO_04 · Cas 5',
    sense: 'max',
    c: [3, 2],
    constraints: [
      { a: [2, 1], op: '<=', b: 9 },
      { a: [1, 2], op: '<=', b: 9 },
      { a: [1, 0], op: '<=', b: 4.5 },
    ],
  },
  'td3-ex1': {
    label: 'TD3 Ex.1',
    source: 'TD3 · Exercice 1',
    sense: 'max',
    c: [2, -1, 2],
    constraints: [
      { a: [2, 1, 0], op: '<=', b: 10 },
      { a: [1, 2, -2], op: '<=', b: 20 },
      { a: [0, 1, 2], op: '<=', b: 5 },
    ],
  },
  'td3-ex2': {
    label: 'TD3 Ex.2',
    source: 'TD3 · Exercice 2',
    sense: 'min',
    c: [1, -3],
    constraints: [
      { a: [3, -2], op: '<=', b: 7 },
      { a: [-1, 4], op: '<=', b: 9 },
      { a: [-2, 3], op: '<=', b: 6 },
    ],
  },
  'td3-ex3': {
    label: 'TD3 Ex.3',
    source: 'TD3 · Exercice 3',
    sense: 'max',
    c: [4, 2],
    constraints: [
      { a: [2, 1], op: '<=', b: 9 },
      { a: [1, 2], op: '<=', b: 9 },
    ],
  },
  'td3-ex4': {
    label: 'TD3 Ex.4',
    source: 'TD3 · Exercice 4',
    sense: 'min',
    c: [2, 3],
    constraints: [
      { a: [0.5, 0.25], op: '<=', b: 4 },
      { a: [1, 3], op: '>=', b: 20 },
      { a: [1, 1], op: '=', b: 10 },
    ],
  },
  'td4-ex4-dual': {
    label: 'TD4 Ex.4 — dual (y1, y2, y3)',
    source: 'TD4 · Exercice 4',
    sense: 'max',
    c: [12, 74, 24],
    constraints: [
      { a: [2, 5, 1], op: '<=', b: 1 },
      { a: [1, 8, 6], op: '<=', b: 1 },
    ],
    rename: { x1: 'y1', x2: 'y2', x3: 'y3' },
  },
  'td4-ex2-dual': {
    label: 'TD4 Ex.2 — dual (y1, y2, y3)',
    source: 'TD4 · Exercice 2',
    sense: 'max',
    c: [5, 6, 3],
    constraints: [
      { a: [4, 3, 1], op: '<=', b: 2 },
      { a: [1, 2, 2], op: '<=', b: 3 },
    ],
    rename: { x1: 'y1', x2: 'y2', x3: 'y3' },
  },
  'td4-ex3-dual': {
    label: 'TD4 Ex.3 — dual (y1, y2, y3)',
    source: 'TD4 · Exercice 3',
    sense: 'max',
    c: [3, 5, 6],
    constraints: [
      { a: [2, 2, 1], op: '<=', b: 2 },
      { a: [1, -1, 4], op: '<=', b: 3 },
    ],
    rename: { x1: 'y1', x2: 'y2', x3: 'y3' },
  },
  'examen-2': {
    label: 'Examen 2026 — Exercice II',
    source: 'Examen Normale 2026 · Exercice II',
    sense: 'max',
    c: [3, 5],
    constraints: [
      { a: [2, 1], op: '<=', b: 10 },
      { a: [1, 2], op: '<=', b: 12 },
      { a: [1, 1], op: '<=', b: 7 },
    ],
  },
  'ro05-ecarts': {
    label: 'RO_05 — exemple des écarts complémentaires',
    source: 'RO_05 · Écarts complémentaires',
    sense: 'max',
    c: [60, 30, 20],
    constraints: [
      { a: [8, 6, 1], op: '<=', b: 48 },
      { a: [4, 2, 1.5], op: '<=', b: 20 },
      { a: [2, 1.5, 0.5], op: '<=', b: 8 },
    ],
  },
};

export const DUAL_PRESETS = {
  'cours-bornes': {
    label: 'RO_05 — exemple des bornes supérieures',
    source: 'RO_05 · Dualité',
    primal: {
      sense: 'max',
      c: [6, 5],
      constraints: [
        { a: [1, 1], op: '<=', b: 5 },
        { a: [3, 2], op: '<=', b: 12 },
      ],
      signs: ['>=', '>='],
    },
  },
  'td4-ex1-p1': {
    label: 'TD4 Ex.1 — P1 (armement)',
    source: 'TD4 · Exercice 1',
    primal: {
      sense: 'min',
      c: [10, 12, 15],
      constraints: [
        { a: [500, 300, 800], op: '>=', b: 100000 },
        { a: [1000, 2000, 1500], op: '>=', b: 200000 },
        { a: [10, 20, 15], op: '>=', b: 100 },
        { a: [100, 80, 150], op: '>=', b: 400 },
        { a: [80, 120, 200], op: '>=', b: 400 },
      ],
      signs: ['>=', '>=', '>='],
    },
  },
  'td4-ex1-p2': {
    label: 'TD4 Ex.1 — P2 (retour vers P1)',
    source: 'TD4 · Exercice 1',
    primal: {
      sense: 'max',
      c: [100000, 200000, 100, 400, 400],
      constraints: [
        { a: [500, 1000, 10, 100, 80], op: '<=', b: 10 },
        { a: [300, 2000, 20, 80, 120], op: '<=', b: 12 },
        { a: [800, 1500, 15, 150, 200], op: '<=', b: 15 },
      ],
      signs: ['>=', '>=', '>=', '>=', '>='],
    },
  },
  'td4-ex2': {
    label: 'TD4 Ex.2 — primal des écarts complémentaires',
    source: 'TD4 · Exercice 2',
    primal: {
      sense: 'min',
      c: [2, 3],
      constraints: [
        { a: [4, 1], op: '>=', b: 5 },
        { a: [3, 2], op: '>=', b: 6 },
        { a: [1, 2], op: '>=', b: 3 },
      ],
      signs: ['>=', '>='],
    },
  },
  'td4-ex4': {
    label: 'TD4 Ex.4 — primal',
    source: 'TD4 · Exercice 4',
    primal: {
      sense: 'min',
      c: [1, 1],
      constraints: [
        { a: [2, 1], op: '>=', b: 12 },
        { a: [5, 8], op: '>=', b: 74 },
        { a: [1, 6], op: '>=', b: 24 },
      ],
      signs: ['>=', '>='],
    },
  },
  'ro05-ex': {
    label: 'RO_05 — exemple (3 produits, 3 ressources)',
    source: 'RO_05 · Théorème des écarts complémentaires',
    primal: {
      sense: 'max',
      c: [60, 30, 20],
      constraints: [
        { a: [8, 6, 1], op: '<=', b: 48 },
        { a: [4, 2, 1.5], op: '<=', b: 20 },
        { a: [2, 1.5, 0.5], op: '<=', b: 8 },
      ],
      signs: ['>=', '>=', '>='],
    },
  },
};

export const COMP_PRESETS = {
  'ro05-ex': {
    label: 'RO_05 — exemple résolu',
    source: 'RO_05 · Écarts complémentaires',
    sense: 'max',
    c: [60, 30, 20],
    constraints: [
      { a: [8, 6, 1], op: '<=', b: 48 },
      { a: [4, 2, 1.5], op: '<=', b: 20 },
      { a: [2, 1.5, 0.5], op: '<=', b: 8 },
    ],
    x: [2, 0, 8],
    y: [0, 10, 10],
  },
  'td4-ex2': {
    label: 'TD4 Ex.2 — solution optimale',
    source: 'TD4 · Exercice 2',
    sense: 'min',
    c: [2, 3],
    constraints: [
      { a: [4, 1], op: '>=', b: 5 },
      { a: [3, 2], op: '>=', b: 6 },
      { a: [1, 2], op: '>=', b: 3 },
    ],
    x: [1.5, 0.75],
    y: [0, 0.25, 1.25],
  },
  'td4-ex3-nonopt': {
    label: 'TD4 Ex.3 — x = (3 ; 1), non optimale',
    source: 'TD4 · Exercice 3',
    sense: 'min',
    c: [2, 3],
    constraints: [
      { a: [2, 1], op: '>=', b: 3 },
      { a: [2, -1], op: '>=', b: 5 },
      { a: [1, 4], op: '>=', b: 6 },
    ],
    x: [3, 1],
    y: [0, 1, 0],
    note: 'x est réalisable, mais les écarts complémentaires ne peuvent pas être tous nuls : x n’est pas optimale.',
  },
  'td4-ex3-opt': {
    label: 'TD4 Ex.3 — x = (26/9 ; 7/9), optimale',
    source: 'TD4 · Exercice 3',
    sense: 'min',
    c: [2, 3],
    constraints: [
      { a: [2, 1], op: '>=', b: 3 },
      { a: [2, -1], op: '>=', b: 5 },
      { a: [1, 4], op: '>=', b: 6 },
    ],
    x: [26 / 9, 7 / 9],
    y: [0, 5 / 9, 8 / 9],
  },
  'td4-ex4': {
    label: 'TD4 Ex.4 — couple optimal primal / dual',
    source: 'TD4 · Exercice 4',
    sense: 'min',
    c: [1, 1],
    constraints: [
      { a: [2, 1], op: '>=', b: 12 },
      { a: [5, 8], op: '>=', b: 74 },
      { a: [1, 6], op: '>=', b: 24 },
    ],
    x: [2, 8],
    y: [3 / 11, 1 / 11, 0],
  },
};
