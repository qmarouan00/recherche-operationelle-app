import { useMemo, useState } from 'react';
import { Search, X, CheckCircle2, Circle, RotateCcw, ChevronDown, ChevronRight } from 'lucide-react';
import { PILLARS, CHAPTERS, SECTIONS, filterChapters, getChapter } from '../data/index.js';

const FILTERS = [
  { id: 'all', label: 'Tous' },
  { id: 'todo', label: 'À revoir' },
  { id: 'done', label: 'Maîtrisés' },
  { id: 'exam', label: 'Examen' },
];

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

export default function Sidebar({
  open, onClose, currentId, section, completed,
  onSelectChapter, onSelectSection, onToggleComplete, onResetProgress,
}) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [openPillars, setOpenPillars] = useState({});

  const completedCount = CHAPTERS.filter((c) => completed[c.id]).length;
  const pct = Math.round((completedCount / CHAPTERS.length) * 100);
  const filtered = useMemo(() => filterChapters(query, filter, completed), [query, filter, completed]);
  const allowed = useMemo(() => new Set(filtered.map((c) => c.id)), [filtered]);
  const forcedOpen = query.trim().length > 0 || filter !== 'all';

  const togglePillar = (id) => setOpenPillars((prev) => ({ ...prev, [id]: !prev[id] }));
  const resetFilters = () => { setQuery(''); setFilter('all'); };

  return (
    <aside className={`sommaire-drawer ${open ? 'is-open' : ''}`} aria-label="Table des matières" aria-hidden={!open}>
      <div className="sommaire-head">
        <div>
          <div className="sommaire-heading">Table des matières</div>
          <div className="text-[12px] text-mut">Recherche Opérationnelle, SMI-S5</div>
        </div>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Fermer le sommaire" title="Fermer">
          <X size={16} />
        </button>
      </div>

      <div className="px-4 py-3 border-b border-line space-y-2.5 flex-none">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-mut pointer-events-none" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="input w-full pl-8 pr-7"
            placeholder="Filtrer un chapitre ou un thème…"
            aria-label="Filtrer les chapitres"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 icon-btn w-6! h-6!"
              aria-label="Effacer le filtre"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap" role="group" aria-label="Filtrer par avancement">
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`chip ${active ? 'chip-accent' : ''}`}
                aria-pressed={active}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 min-h-0 pane-scroll">
        {filtered.length === 0 && (
          <div className="px-5 py-8 text-center">
            <p className="text-[13px] text-mut">
              {query.trim()
                ? `Aucun chapitre ne correspond à « ${query.trim()} ».`
                : 'Aucun chapitre dans cette sélection.'}
            </p>
            <button type="button" className="btn btn-xs mt-3" onClick={resetFilters}>
              Tout afficher
            </button>
          </div>
        )}

        {PILLARS.map((pillar, idx) => {
          const chapters = pillar.chapters.map(getChapter).filter((c) => c && allowed.has(c.id));
          if (!chapters.length) return null;
          const expanded = forcedOpen || openPillars[pillar.id] !== false;
          const doneInPillar = chapters.filter((c) => completed[c.id]).length;
          return (
            <section key={pillar.id} className="pillar-block">
              <button
                type="button"
                className="pillar-trigger"
                onClick={() => togglePillar(pillar.id)}
                aria-expanded={expanded}
              >
                <span className="pillar-numeral">{ROMAN[idx] || pillar.number}.</span>
                <span className="pillar-name">{pillar.short}</span>
                <span className="text-[11.5px] text-mut tabular shrink-0 mr-1">
                  {doneInPillar}/{chapters.length}
                </span>
                {expanded
                  ? <ChevronDown size={14} className="text-mut shrink-0 self-center" />
                  : <ChevronRight size={14} className="text-mut shrink-0 self-center" />}
              </button>

              {expanded && (
                <div className="space-y-1 mt-1">
                  {chapters.map((ch) => {
                    const active = ch.id === currentId;
                    const done = !!completed[ch.id];
                    return (
                      <div key={ch.id}>
                        <div className={`toc-chapter ${active ? 'is-active' : ''}`}>
                          <button
                            type="button"
                            onClick={() => onToggleComplete(ch.id)}
                            className="mt-[2px] shrink-0"
                            title={done ? 'Marquer à revoir' : 'Marquer comme maîtrisé'}
                            aria-label={done ? `Marquer le chapitre ${ch.number} à revoir` : `Marquer le chapitre ${ch.number} comme maîtrisé`}
                            aria-pressed={done}
                          >
                            {done
                              ? <CheckCircle2 size={15} style={{ color: 'var(--emerald)' }} />
                              : <Circle size={15} style={{ color: 'var(--ink-muted)' }} />}
                          </button>
                          <button
                            type="button"
                            onClick={() => onSelectChapter(ch.id)}
                            className="flex-1 min-w-0 text-left"
                          >
                            <span className="font-serif-math font-bold text-accent mr-1.5">{ch.number}.</span>
                            <span>{ch.title}</span>
                          </button>
                        </div>

                        {active && (
                          <div className="ml-6 pl-2.5 mt-1 mb-1.5 border-l border-line space-y-0.5">
                            {SECTIONS.map((sec) => (
                              <button
                                key={sec.id}
                                type="button"
                                onClick={() => onSelectSection(sec.id)}
                                className={`toc-sublink ${section === sec.id ? 'is-active' : ''}`}
                              >
                                <span>{sec.label}</span>
                                {sec.id === 'exercices' && (
                                  <span className="text-[11px] opacity-70 tabular">{ch.exercices.length}</span>
                                )}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>

      <div className="px-4 py-3 border-t border-line flex items-center justify-between gap-2 flex-none">
        <div className="text-[12px] text-mut tabular">
          Progression : <strong className="text-ink">{completedCount}/{CHAPTERS.length}</strong> ({pct} %)
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-xs"
          onClick={onResetProgress}
          title="Réinitialiser la progression"
        >
          <RotateCcw size={12} />
          Réinitialiser
        </button>
      </div>
    </aside>
  );
}
