import { useMemo, useState } from 'react';
import {
  CheckCircle2, Circle, Clock, ChevronLeft, ChevronRight, Eye, EyeOff,
  ListChecks, Calculator, Network, LineChart, ArrowRight, Sparkles, Check,
} from 'lucide-react';
import { renderMarkdown } from '../lib/markdown.js';
import { CHAPTERS, SECTIONS, getChapter, getPillar } from '../data/index.js';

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
    return { label: 'Ouvrir dans le canvas Plan 2D', icon: LineChart, request: { target: 'canvas', tab: 'plan', preset: c.preset } };
  }
  if (c.tab === 'graph') {
    return { label: 'Ouvrir dans le canvas Graphe', icon: Network, request: { target: 'canvas', tab: 'graph', preset: c.preset } };
  }
  if (c.sub === 'dual') {
    return { label: 'Ouvrir dans le calculateur Dual', icon: Calculator, request: { target: 'calc', tab: 'dual', preset: c.preset } };
  }
  if (c.sub === 'ecarts') {
    return { label: 'Ouvrir dans les écarts complémentaires', icon: Calculator, request: { target: 'calc', tab: 'ecarts', preset: c.preset } };
  }
  return { label: 'Ouvrir dans le calculateur Simplexe', icon: Calculator, request: { target: 'calc', tab: 'simplexe', preset: c.preset } };
}

function ExerciseCard({ ex, onOpen }) {
  const [revealed, setRevealed] = useState(0);
  const total = ex.solution.length;
  const allShown = revealed >= total;
  const action = canvasAction(ex);
  const planAction = ex.canvas?.planPreset
    ? { label: 'Vérifier dans le canvas Plan 2D', icon: LineChart, request: { target: 'canvas', tab: 'plan', preset: ex.canvas.planPreset } }
    : null;

  return (
    <article className="exo">
      <div className="exo-head">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="min-w-0 flex-1">
            <h3 className="text-[15px] font-bold text-ink leading-snug">{ex.title}</h3>
            <div className="flex items-center gap-2 flex-wrap mt-1.5">
              <span className={`${difficultyChip(ex.difficulty)}`}>{ex.difficulty}</span>
              {ex.tags?.map((t) => (
                <span key={t} className="chip">{t}</span>
              ))}
              <span className="text-[10.5px] text-mut inline-flex items-center gap-1">
                <ListChecks size={11} /> {ex.source}
              </span>
            </div>
          </div>
          {(action || planAction) && (
            <div className="flex flex-wrap gap-1.5 shrink-0">
              {action && (
                <button
                  type="button"
                  className="btn btn-xs"
                  onClick={() => onOpen(action.request)}
                  title="Charger cet exercice dans l’atelier interactif"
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
                  title="Tracer la région réalisable et les sommets de cet exercice"
                >
                  <planAction.icon size={13} />
                  {planAction.label}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="px-4 pt-4 pb-1">
        <Md src={ex.statement} />
      </div>

      <div className="px-4 pb-4 pt-3 mt-2 border-t border-line">
        {revealed === 0 ? (
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              className="btn btn-primary btn-xs"
              onClick={() => setRevealed(1)}
            >
              <Eye size={14} />
              Afficher la solution pas à pas
              <span className="font-mono opacity-75">({total} étapes)</span>
            </button>
            <span className="text-[11px] text-mut">
              Cliquez pour révéler la correction étape par étape, ou tout afficher d’un coup.
            </span>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2 flex-wrap mb-3">
              <button
                type="button"
                className="btn btn-xs"
                onClick={() => setRevealed((v) => Math.min(total, v + 1))}
                disabled={allShown}
                style={allShown ? { opacity: 0.55, cursor: 'default' } : undefined}
              >
                <Sparkles size={13} />
                {allShown ? 'Solution complète' : 'Étape suivante'}
                <span className="font-mono opacity-70">({revealed}/{total})</span>
              </button>
              {!allShown && (
                <button type="button" className="btn btn-xs" onClick={() => setRevealed(total)}>
                  Tout afficher
                </button>
              )}
              <button
                type="button"
                className="btn btn-ghost btn-xs"
                onClick={() => setRevealed(0)}
                title="Masquer la solution"
              >
                <EyeOff size={13} />
                Masquer
              </button>
              <span className="ml-auto text-[10.5px] text-mut inline-flex items-center gap-1">
                {allShown ? <CheckCircle2 size={12} style={{ color: 'var(--c-good)' }} /> : <Circle size={12} />}
                Correction {ex.source}
              </span>
            </div>

            <div>
              {ex.solution.slice(0, revealed).map((s, i) => (
                <div key={i} className="step fade-in">
                  <span className="step-num">{i + 1}</span>
                  <h4 className="text-[13px] font-bold text-ink mb-1.5 leading-snug">{s.title}</h4>
                  <Md src={s.body} className="text-[13.5px]" />
                </div>
              ))}
            </div>

            {allShown && (
              <div className="answer-box mt-3 fade-in">
                <div className="lbl mb-1.5 inline-flex items-center gap-1.5" style={{ color: 'var(--c-accent)' }}>
                  <Check size={13} /> Réponse finale à retenir
                </div>
                <Md src={ex.answer} className="text-[13px]" />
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

  const essentielHtml = useMemo(
    () => (section === 'essentiel' ? renderMarkdown(chapter.essentiel) : ''),
    [chapter, section]
  );
  const detailsHtml = useMemo(
    () => (section === 'details' ? renderMarkdown(chapter.details) : ''),
    [chapter, section]
  );

  return (
    <div className="flex flex-col h-full min-h-0" style={{ background: 'var(--c-bg)' }}>
      <div className="flex-1 min-h-0 pane-scroll">
        <div className="max-w-[920px] mx-auto px-4 sm:px-6 lg:px-8 py-5">
          {/* En-tête du chapitre */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="chip chip-accent">Pilier {pillar.number} · {pillar.short}</span>
            <span className="chip">{chapter.source}</span>
            <span className="chip"><Clock size={11} /> {chapter.duration}</span>
          </div>

          <div className="flex flex-wrap items-start justify-between gap-3 mt-3">
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-mut">
                Chapitre {chapter.number} / {CHAPTERS.length}
              </div>
              <h1 className="text-[22px] sm:text-[27px] font-extrabold tracking-[-0.02em] text-ink leading-[1.15] mt-1">
                {chapter.title}
              </h1>
              <p className="text-[13.5px] font-semibold mt-1.5" style={{ color: 'var(--c-accent)' }}>
                {chapter.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onToggleComplete(chapter.id)}
              className={`btn shrink-0 ${done ? '' : 'btn-primary'}`}
              style={done ? {
                borderColor: 'color-mix(in srgb, var(--c-good) 45%, transparent)',
                color: 'var(--c-good)',
                background: 'color-mix(in srgb, var(--c-good) 9%, transparent)',
              } : undefined}
              title={done ? 'Cliquer pour marquer ce chapitre comme à faire' : 'Marquer ce chapitre comme terminé'}
            >
              {done ? <CheckCircle2 size={15} /> : <Circle size={15} />}
              {done ? 'Chapitre terminé' : 'Marquer comme terminé'}
            </button>
          </div>

          <p className="text-[13.5px] text-ink2 leading-relaxed mt-3 max-w-3xl">{chapter.description}</p>

          {/* Onglets des trois sections */}
          <div
            className="sticky top-0 z-20 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-2.5 mt-5 mb-5 border-b border-line"
            style={{ background: 'var(--c-bg)' }}
            role="tablist"
            aria-label="Sections du chapitre"
          >
            <div className="flex gap-2">
              {SECTIONS.map((sec) => {
                const active = section === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onChangeSection(sec.id)}
                    title={sec.hint}
                    className={`flex-1 min-w-0 flex items-center justify-center gap-2 rounded-xl border px-2.5 py-2 transition-all ${
                      active
                        ? 'border-accent bg-panel text-ink'
                        : 'border-line bg-panel/50 text-mut hover:text-ink hover:border-line2'
                    }`}
                    style={active ? {
                      boxShadow: '0 0 0 1px color-mix(in srgb, var(--c-accent) 35%, transparent), 0 6px 16px -12px var(--c-accent)',
                      background: 'color-mix(in srgb, var(--c-accent) 8%, var(--c-panel))',
                    } : undefined}
                  >
                    <span className="text-[15px] leading-none">{sec.icon}</span>
                    <span className="text-[12px] sm:text-[12.5px] font-bold leading-tight text-center">
                      {sec.label}
                      {sec.id === 'exercices' && (
                        <span className="ml-1.5 font-mono text-[10.5px] opacity-70">({chapter.exercices.length})</span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Contenu de la section */}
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
              <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
                <div>
                  <h2 className="text-[16px] font-bold text-ink flex items-center gap-2">
                    <ListChecks size={17} style={{ color: 'var(--c-accent)' }} />
                    Exercices du chapitre
                  </h2>
                  <p className="text-[12px] text-mut mt-0.5">
                    {chapter.exercices.length} exercice{chapter.exercices.length > 1 ? 's' : ''} corrigé{chapter.exercices.length > 1 ? 's' : ''} pas à pas · cliquez pour révéler les étapes.
                  </p>
                </div>
                <span className="chip chip-accent">{chapter.source}</span>
              </div>
              {chapter.exercices.map((ex) => (
                <ExerciseCard key={chapter.id + '-' + ex.id} ex={ex} onOpen={onOpenWorkspace} />
              ))}
            </div>
          )}

          {/* Navigation entre chapitres */}
          <nav className="mt-8 pt-5 border-t border-line grid grid-cols-1 sm:grid-cols-2 gap-2.5" aria-label="Chapitres précédent et suivant">
            {prev ? (
              <button
                type="button"
                onClick={() => onNavigate(prev.id, section)}
                className="card p-3 text-left transition-all hover:border-accent group"
              >
                <span className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-mut">
                  <ChevronLeft size={13} /> Chapitre précédent
                </span>
                <span className="flex items-center gap-2 mt-1">
                  <span className="chip shrink-0">Ch.{prev.number}</span>
                  <span className="text-[12.5px] font-semibold text-ink leading-snug group-hover:text-accent transition-colors">{prev.title}</span>
                </span>
              </button>
            ) : <div className="hidden sm:block" />}
            {next ? (
              <button
                type="button"
                onClick={() => onNavigate(next.id, section)}
                className="card p-3 text-left transition-all hover:border-accent group"
              >
                <span className="flex items-center justify-end gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-mut">
                  Chapitre suivant <ChevronRight size={13} />
                </span>
                <span className="flex items-center justify-end gap-2 mt-1">
                  <span className="text-[12.5px] font-semibold text-ink leading-snug text-right group-hover:text-accent transition-colors">{next.title}</span>
                  <span className="chip shrink-0">Ch.{next.number}</span>
                </span>
              </button>
            ) : (
              <div className="card p-3 text-left" style={{ borderStyle: 'dashed' }}>
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-mut">Fin du parcours</span>
                <span className="block text-[12.5px] font-semibold text-ink mt-1 flex items-center gap-1.5">
                  <CheckCircle2 size={14} style={{ color: 'var(--c-good)' }} />
                  Vous avez parcouru les 9 chapitres — place aux révisions !
                </span>
              </div>
            )}
          </nav>
          <div className="h-2" />
        </div>
      </div>
    </div>
  );
}
