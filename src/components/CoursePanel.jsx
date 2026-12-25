import { useMemo, useState } from 'react';
import {
  CheckCircle2, Circle, ChevronLeft, ChevronRight, Eye, EyeOff,
  Calculator, Network, LineChart, Compass, BookOpen, PenTool,
} from 'lucide-react';
import { renderMarkdown } from '../lib/markdown.js';
import { CHAPTERS, SECTIONS, getPillar } from '../data/index.js';

const SECTION_ICONS = {
  essentiel: Compass,
  details: BookOpen,
  exercices: PenTool,
};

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
    return { label: 'Tracer dans le Plan 2D', icon: LineChart, request: { target: 'canvas', tab: 'plan', preset: c.preset } };
  }
  if (c.tab === 'graph') {
    return { label: 'Ouvrir le Graphe', icon: Network, request: { target: 'canvas', tab: 'graph', preset: c.preset } };
  }
  if (c.sub === 'dual') {
    return { label: 'Vérifier le Dual', icon: Calculator, request: { target: 'calc', tab: 'dual', preset: c.preset } };
  }
  if (c.sub === 'ecarts') {
    return { label: 'Tester les écarts', icon: Calculator, request: { target: 'calc', tab: 'ecarts', preset: c.preset } };
  }
  return { label: 'Résoudre au Simplexe', icon: Calculator, request: { target: 'calc', tab: 'simplexe', preset: c.preset } };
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
            <h3 className="exo-title">{ex.title}</h3>
            <div className="flex items-center gap-2 flex-wrap mt-2">
              <span className={difficultyChip(ex.difficulty)}>{ex.difficulty}</span>
              <span className="text-[12px] text-mut">{ex.source}</span>
            </div>
          </div>
          {(action || planAction) && (
            <div className="flex flex-wrap gap-1.5 shrink-0">
              {action && (
                <button
                  type="button"
                  className="btn btn-xs"
                  onClick={() => onOpen(action.request)}
                  title="Charger cet exercice dans la table de travail"
                >
                  <action.icon size={13} />
                  {action.label}
                </button>
              )}
              {planAction && (
                <button
                  type="button"
                  className="btn btn-xs"
                  onClick={() => onOpen(planAction.request)}
                  title="Tracer la région réalisable de cet exercice"
                >
                  <planAction.icon size={13} />
                  {planAction.label}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="px-5 pt-5 pb-2">
        <Md src={ex.statement} />
      </div>

      <div className="px-5 pb-5 pt-3.5 mt-2 border-t border-line">
        {revealed === 0 ? (
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              className="btn btn-primary btn-xs"
              onClick={() => setRevealed(1)}
            >
              <Eye size={13} />
              Voir la résolution ({total} étapes)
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
                <EyeOff size={13} />
                Masquer
              </button>
              <span className="ml-auto text-[12px] text-mut tabular">
                Étape {revealed} sur {total}
              </span>
            </div>

            <div>
              {ex.solution.slice(0, revealed).map((s, i) => (
                <div key={i} className="step">
                  <span className="step-num">{i + 1}</span>
                  <h4 className="font-serif-math text-[15px] font-bold text-ink mb-1.5 leading-snug">{s.title}</h4>
                  <Md src={s.body} className="text-[14px]" />
                </div>
              ))}
            </div>

            {allShown && (
              <div className="answer-box mt-4">
                <div className="font-serif-math text-[14px] font-bold mb-1.5 flex items-center" style={{ color: 'var(--emerald)' }}>
                  Conclusion
                  <span className="qed-mark" aria-hidden="true" title="C.Q.F.D." />
                </div>
                <Md src={ex.answer} className="text-[14px]" />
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
    <div className="flex flex-col h-full min-h-0">
      <div className="flex-1 min-h-0 pane-scroll">
        <div className="monograph-wrap">
          <article className="monograph-sheet">
            <div className="monograph-running-head">
              <span>Recherche Opérationnelle — Filière SMI-S5</span>
              <span>§ {chapter.number} — {pillar.short}</span>
            </div>

            {/* En-tête de chapitre façon manuel mathématique (sans eyebrow en majuscules) */}
            <header className="chapter-banner">
              <h1 className="chapter-title">
                <span style={{ color: 'var(--accent)' }}>{chapter.number}.</span>{' '}
                {chapter.title}
              </h1>
              <p className="chapter-lead">{chapter.description}</p>

              <div className="chapter-meta-row">
                <div className="flex items-center gap-2 flex-wrap text-[12.5px] text-mut">
                  <span className="chip">{pillar.short}</span>
                  <span className="chip">{chapter.source}</span>
                  <span className="text-[12px]">{chapter.duration}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleComplete(chapter.id)}
                  className={`mastery-btn ${done ? 'is-done' : ''}`}
                >
                  {done ? <CheckCircle2 size={15} /> : <Circle size={15} />}
                  {done ? 'Chapitre maîtrisé' : 'Marquer comme maîtrisé'}
                </button>
              </div>
            </header>

            {/* Onglets de cahier */}
            <div className="notebook-tabs" role="tablist" aria-label="Sections du chapitre">
              {SECTIONS.map((sec) => {
                const active = section === sec.id;
                const Icon = SECTION_ICONS[sec.id] || BookOpen;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onChangeSection(sec.id)}
                    className={`notebook-tab ${active ? 'is-active' : ''}`}
                  >
                    <Icon size={14} className="hidden min-[460px]:inline-block shrink-0" />
                    <span className="truncate">{sec.label}</span>
                    {sec.id === 'exercices' && (
                      <span className="text-[11.5px] text-mut tabular shrink-0">({chapter.exercices.length})</span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Corps du chapitre */}
            {section === 'essentiel' && (
              <div key={chapter.id + '-essentiel'}>
                <Md src={chapter.essentiel} />
              </div>
            )}

            {section === 'details' && (
              <div key={chapter.id + '-details'}>
                <Md src={chapter.details} />
              </div>
            )}

            {section === 'exercices' && (
              <div key={chapter.id + '-exercices'}>
                {chapter.exercices.map((ex) => (
                  <ExerciseCard key={chapter.id + '-' + ex.id} ex={ex} onOpen={onOpenWorkspace} />
                ))}
              </div>
            )}

            {/* Navigation chapitre précédent / suivant */}
            <nav className="mt-12 pt-6 border-t border-line grid grid-cols-1 sm:grid-cols-2 gap-3" aria-label="Navigation entre chapitres">
              {prev ? (
                <button
                  type="button"
                  onClick={() => onNavigate(prev.id, section)}
                  className="card p-3.5 text-left transition-colors hover:bg-panel2"
                >
                  <span className="flex items-center gap-1 text-[12px] text-mut">
                    <ChevronLeft size={14} /> Chapitre précédent
                  </span>
                  <span className="block font-serif-math text-[15px] font-bold text-ink mt-1 truncate">
                    {prev.number}. {prev.title}
                  </span>
                </button>
              ) : <div className="hidden sm:block" />}
              {next ? (
                <button
                  type="button"
                  onClick={() => onNavigate(next.id, section)}
                  className="card p-3.5 text-right transition-colors hover:bg-panel2"
                >
                  <span className="flex items-center justify-end gap-1 text-[12px] text-mut">
                    Chapitre suivant <ChevronRight size={14} />
                  </span>
                  <span className="block font-serif-math text-[15px] font-bold text-ink mt-1 truncate">
                    {next.number}. {next.title}
                  </span>
                </button>
              ) : (
                <div className="card p-3.5 text-right">
                  <span className="text-[12px] text-mut">Programme complet</span>
                  <span className="block font-serif-math text-[15px] font-bold text-ink mt-1">
                    Prêt pour l’examen SMI-S5
                    <span className="qed-mark" aria-hidden="true" />
                  </span>
                </div>
              )}
            </nav>
          </article>
        </div>
      </div>
    </div>
  );
}
