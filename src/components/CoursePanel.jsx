import { useMemo, useState } from 'react';
import {
  CheckCircle2, Circle, ChevronLeft, ChevronRight, Eye, EyeOff,
  Calculator, Network, LineChart, Check,
} from 'lucide-react';
import { renderMarkdown } from '../lib/markdown.js';
import { CHAPTERS, SECTIONS, getChapter, getPillar } from '../data/index.js';

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

function Md({ src, className = '' }) {
  const html = useMemo(() => renderMarkdown(src || ''), [src]);
  return <div className={`md ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}

function difficultyChip(difficulty) {
  if (difficulty === 'Facile') return 'chip chip-accent';
  if (difficulty === 'Difficile') return 'chip';
  return 'chip chip-amber';
}

function canvasAction(ex) {
  const c = ex.canvas;
  if (!c) return null;
  if (c.tab === 'plan') {
    return { label: 'Plan 2D', icon: LineChart, request: { target: 'canvas', tab: 'plan', preset: c.preset } };
  }
  if (c.tab === 'graph') {
    return { label: 'Graphe', icon: Network, request: { target: 'canvas', tab: 'graph', preset: c.preset } };
  }
  if (c.sub === 'dual') {
    return { label: 'Calculateur Dual', icon: Calculator, request: { target: 'calc', tab: 'dual', preset: c.preset } };
  }
  if (c.sub === 'ecarts') {
    return { label: 'Écarts compl.', icon: Calculator, request: { target: 'calc', tab: 'ecarts', preset: c.preset } };
  }
  return { label: 'Calculateur Simplexe', icon: Calculator, request: { target: 'calc', tab: 'simplexe', preset: c.preset } };
}

function ExerciseCard({ ex, onOpen }) {
  const [revealed, setRevealed] = useState(0);
  const total = ex.solution.length;
  const allShown = revealed >= total;
  const action = canvasAction(ex);
  const planAction = ex.canvas?.planPreset
    ? { label: 'Vérifier (Plan 2D)', icon: LineChart, request: { target: 'canvas', tab: 'plan', preset: ex.canvas.planPreset } }
    : null;

  return (
    <article className="exo">
      <div className="exo-head">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="min-w-0 flex-1">
            <h3 className="text-[15px] font-semibold text-ink leading-snug">{ex.title}</h3>
            <div className="flex items-center gap-2 flex-wrap mt-1.5">
              <span className={difficultyChip(ex.difficulty)}>{ex.difficulty}</span>
              <span className="text-[11.5px] text-mut">{ex.source}</span>
            </div>
          </div>
          {(action || planAction) && (
            <div className="flex flex-wrap gap-1.5 shrink-0">
              {action && (
                <button
                  type="button"
                  className="btn btn-xs"
                  onClick={() => onOpen(action.request)}
                  title="Charger cet exercice dans l’atelier"
                >
                  <action.icon size={12} />
                  {action.label}
                </button>
              )}
              {planAction && (
                <button
                  type="button"
                  className="btn btn-xs"
                  onClick={() => onOpen(planAction.request)}
                  title="Tracer le domaine réalisable dans le Plan 2D"
                >
                  <planAction.icon size={12} />
                  {planAction.label}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="px-4 pt-4 pb-2">
        <Md src={ex.statement} />
      </div>

      <div className="px-4 pb-4 pt-3 mt-2 border-t border-line">
        {revealed === 0 ? (
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              className="btn btn-primary btn-xs"
              onClick={() => setRevealed(1)}
            >
              <Eye size={13} />
              Afficher la solution ({total} étapes)
            </button>
            <button
              type="button"
              className="btn btn-xs"
              onClick={() => setRevealed(total)}
            >
              Tout afficher
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2 flex-wrap mb-4">
              {!allShown && (
                <button
                  type="button"
                  className="btn btn-primary btn-xs"
                  onClick={() => setRevealed((v) => Math.min(total, v + 1))}
                >
                  Étape suivante ({revealed}/{total})
                </button>
              )}
              {!allShown && (
                <button type="button" className="btn btn-xs" onClick={() => setRevealed(total)}>
                  Tout afficher
                </button>
              )}
              <button
                type="button"
                className="btn btn-ghost btn-xs"
                onClick={() => setRevealed(0)}
              >
                <EyeOff size={12} />
                Masquer
              </button>
              <span className="ml-auto text-[11px] font-mono text-mut tabular">
                {revealed}/{total}
              </span>
            </div>

            <div>
              {ex.solution.slice(0, revealed).map((s, i) => (
                <div key={i} className="step fade-in">
                  <span className="step-num">{i + 1}</span>
                  <h4 className="text-[13.5px] font-semibold text-ink mb-1.5 leading-snug">{s.title}</h4>
                  <Md src={s.body} className="text-[13.5px]" />
                </div>
              ))}
            </div>

            {allShown && (
              <div className="answer-box mt-4 fade-in">
                <div className="text-[11px] font-semibold uppercase tracking-wider mb-1.5 inline-flex items-center gap-1.5" style={{ color: 'var(--green)' }}>
                  <Check size={12} /> Réponse finale
                </div>
                <Md src={ex.answer} className="text-[13.5px]" />
              </div>
            )}
          </>
        )}
      </div>
    </article>
  );
}

export default function CoursePanel({
  chapter, section, completed, onToggleComplete, onChangeSection,
  onOpenWorkspace, onNavigate,
}) {
  const pillar = getPillar(chapter.pillarId);
  const idx = CHAPTERS.findIndex((c) => c.id === chapter.id);
  const prev = idx > 0 ? CHAPTERS[idx - 1] : null;
  const next = idx < CHAPTERS.length - 1 ? CHAPTERS[idx + 1] : null;
  const done = !!completed[chapter.id];

  return (
    <div className="flex flex-col h-full min-h-0" style={{ background: 'var(--bg)' }}>
      <div className="flex-1 min-h-0 pane-scroll">
        <div className="lesson-wrap">
          {/* En-tête éditorial calme */}
          <header className="lesson-header">
            <div className="lesson-eyebrow">
              <span className="font-mono" style={{ color: 'var(--accent)' }}>
                Pilier {ROMAN[pillar.number - 1] || pillar.number}
              </span>
              <span style={{ color: 'var(--border-strong)' }}>·</span>
              <span>Chapitre {chapter.number}/{CHAPTERS.length}</span>
              <span style={{ color: 'var(--border-strong)' }}>·</span>
              <span>{chapter.source}</span>
              <span style={{ color: 'var(--border-strong)' }}>·</span>
              <span>{chapter.duration}</span>
            </div>

            <h1 className="lesson-title">{chapter.title}</h1>
            <p className="lesson-summary">{chapter.description}</p>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => onToggleComplete(chapter.id)}
                className={`chapter-toggle-btn ${done ? 'is-done' : ''}`}
              >
                {done ? <CheckCircle2 size={14} /> : <Circle size={14} />}
                {done ? 'Chapitre terminé' : 'Marquer comme terminé'}
              </button>
            </div>
          </header>

          {/* Onglets discrets soulignés */}
          <div className="section-tabs" role="tablist" aria-label="Sections du chapitre">
            {SECTIONS.map((sec) => {
              const active = section === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onChangeSection(sec.id)}
                  className={`section-tab ${active ? 'is-active' : ''}`}
                >
                  <span>{sec.label}</span>
                  {sec.id === 'exercices' && (
                    <span className="font-mono text-[11px] text-mut tabular">{chapter.exercices.length}</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Contenu */}
          {section === 'essentiel' && (
            <div className="fade-in" key={chapter.id + '-essentiel'}>
              <Md src={chapter.essentiel} />
            </div>
          )}

          {section === 'details' && (
            <div className="fade-in" key={chapter.id + '-details'}>
              <Md src={chapter.details} />
            </div>
          )}

          {section === 'exercices' && (
            <div className="fade-in" key={chapter.id + '-exercices'}>
              {chapter.exercices.map((ex) => (
                <ExerciseCard key={chapter.id + '-' + ex.id} ex={ex} onOpen={onOpenWorkspace} />
              ))}
            </div>
          )}

          {/* Navigation entre chapitres */}
          <nav className="mt-10 pt-5 border-t border-line grid grid-cols-1 sm:grid-cols-2 gap-3" aria-label="Chapitres précédent et suivant">
            {prev ? (
              <button
                type="button"
                onClick={() => onNavigate(prev.id, section)}
                className="card p-3 text-left transition-colors hover:bg-panel2"
              >
                <span className="flex items-center gap-1 text-[11px] text-mut">
                  <ChevronLeft size={13} /> Précédent
                </span>
                <span className="block text-[13px] font-semibold text-ink mt-1 truncate">
                  {prev.number}. {prev.title}
                </span>
              </button>
            ) : <div className="hidden sm:block" />}
            {next ? (
              <button
                type="button"
                onClick={() => onNavigate(next.id, section)}
                className="card p-3 text-right transition-colors hover:bg-panel2"
              >
                <span className="flex items-center justify-end gap-1 text-[11px] text-mut">
                  Suivant <ChevronRight size={13} />
                </span>
                <span className="block text-[13px] font-semibold text-ink mt-1 truncate">
                  {next.number}. {next.title}
                </span>
              </button>
            ) : (
              <div className="card p-3 text-right">
                <span className="text-[11px] text-mut">Fin du parcours</span>
                <span className="block text-[13px] font-medium text-ink mt-1">
                  Les 9 chapitres sont couverts.
                </span>
              </div>
            )}
          </nav>
        </div>
      </div>
    </div>
  );
}
