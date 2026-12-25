import ch1 from './chapters/ch1.js';
import ch2 from './chapters/ch2.js';
import ch3 from './chapters/ch3.js';
import ch4 from './chapters/ch4.js';
import ch5 from './chapters/ch5.js';
import ch6 from './chapters/ch6.js';
import ch7 from './chapters/ch7.js';
import ch8 from './chapters/ch8.js';
import ch9 from './chapters/ch9.js';
import { stripMarkdown } from '../lib/markdown.js';

export const CHAPTERS = [ch1, ch2, ch3, ch4, ch5, ch6, ch7, ch8, ch9];

export const PILLARS = [
  {
    id: 'p1',
    number: 1,
    title: 'Modélisation & résolution graphique',
    short: 'Modélisation',
    description: 'Traduire un énoncé en programme linéaire, puis le résoudre dans le plan.',
    chapters: ['ch1', 'ch2'],
  },
  {
    id: 'p2',
    number: 2,
    title: 'Forme standard & algorithme du simplexe',
    short: 'Simplexe',
    description: 'Mettre le PL sous forme standard, construire les tableaux et pivoter jusqu’à l’optimum.',
    chapters: ['ch3', 'ch4'],
  },
  {
    id: 'p3',
    number: 3,
    title: 'Dualité & écarts complémentaires',
    short: 'Dualité',
    description: 'Construire le dual, interpréter les prix d’ombre et exploiter les écarts complémentaires.',
    chapters: ['ch5', 'ch6'],
  },
  {
    id: 'p4',
    number: 4,
    title: 'Programmation en nombres entiers & algorithmes sur les graphes',
    short: 'PLNE & Graphes',
    description: 'Relaxation linéaire, Branch and Bound, plus courts chemins (Dijkstra, Bellman-Ford) et arbre couvrant (Kruskal).',
    chapters: ['ch7', 'ch8'],
  },
  {
    id: 'p5',
    number: 5,
    title: 'Atelier examen & révisions',
    short: 'Examen blanc',
    description: 'Synthèse des 4 types d’exercices et sujet officiel de la session normale 2025–2026.',
    chapters: ['ch9'],
  },
];

export function getChapter(id) {
  return CHAPTERS.find((c) => c.id === id) || null;
}

export function getChapterByNumber(num) {
  return CHAPTERS.find((c) => c.number === Number(num)) || null;
}

export function getPillar(id) {
  return PILLARS.find((p) => p.id === id) || null;
}

export function getPillarOfChapter(chapterId) {
  const ch = getChapter(chapterId);
  return ch ? getPillar(ch.pillarId) : null;
}

export const SECTIONS = [
  { id: 'essentiel', label: 'L’Essentiel', icon: '📌', hint: 'Définitions, théorèmes et méthode' },
  { id: 'details', label: 'Détails & Théorie', icon: '🔍', hint: 'Approfondissement et lecture des corrigés' },
  { id: 'exercices', label: 'Exercices Pratiques', icon: '📝', hint: 'Énoncés, étapes et solutions' },
];

/** Normalise une chaîne pour la recherche (minuscules, sans accents). */
export function normalizeText(str) {
  return String(str ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

const searchIndex = CHAPTERS.map((ch) => {
  const pillar = getPillar(ch.pillarId);
  const base = normalizeText(
    [ch.title, ch.subtitle, ch.source, ch.description, pillar?.title, pillar?.short].join(' ')
  );
  const sections = {
    essentiel: normalizeText(stripMarkdown(ch.essentiel || '')),
    details: normalizeText(stripMarkdown(ch.details || '')),
    exercices: normalizeText(
      (ch.exercices || [])
        .map((ex) => [ex.title, ex.source, (ex.tags || []).join(' '), stripMarkdown(ex.statement || '')].join(' '))
        .join(' ')
    ),
  };
  return { chapter: ch, base, sections };
});

/**
 * Recherche par mots-clés dans les titres, l'Essentiel, les Détails et les Exercices.
 * Tous les mots de la requête doivent être présents. Retourne les chapitres triés par pertinence,
 * avec la section la plus pertinente pour une navigation directe.
 */
export function searchChapters(query) {
  const tokens = normalizeText(query).split(/\s+/).filter(Boolean);
  if (!tokens.length) return [];
  const out = [];
  for (const entry of searchIndex) {
    const full = [entry.base, entry.sections.essentiel, entry.sections.details, entry.sections.exercices].join(' ');
    if (!tokens.every((t) => full.includes(t))) continue;
    let score = tokens.reduce((acc, t) => acc + (entry.base.includes(t) ? 6 : 0), 0);
    let bestSection = 'essentiel';
    let bestScore = -1;
    for (const sec of ['essentiel', 'details', 'exercices']) {
      const text = entry.sections[sec];
      const s = tokens.reduce((acc, t) => acc + (text.includes(t) ? 1 : 0), 0);
      score += s;
      if (s > bestScore) { bestScore = s; bestSection = sec; }
    }
    out.push({ chapterId: entry.chapter.id, section: bestSection, score });
  }
  return out.sort((a, b) => b.score - a.score || getChapter(a.chapterId).number - getChapter(b.chapterId).number);
}

/** Chapitres correspondant à un filtre de la barre latérale. */
export function filterChapters(query, filter = 'all', completed = {}) {
  const results = query.trim() ? searchChapters(query) : null;
  const allowed = results ? new Set(results.map((r) => r.chapterId)) : null;
  return CHAPTERS.filter((ch) => {
    if (allowed && !allowed.has(ch.id)) return false;
    if (filter === 'todo') return !completed[ch.id];
    if (filter === 'done') return !!completed[ch.id];
    if (filter === 'exam') return ch.id === 'ch9';
    return true;
  });
}

export function chapterText(ch, section) {
  if (section === 'essentiel') return ch.essentiel || '';
  if (section === 'details') return ch.details || '';
  return (ch.exercices || []).map((e) => `${e.title}\n${e.statement}\n${e.answer || ''}`).join('\n\n');
}
