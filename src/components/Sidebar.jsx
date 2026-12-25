import { useMemo, useState } from 'react';
import { Search, X, CheckCircle2, Circle, RotateCcw } from 'lucide-react';
import { PILLARS, CHAPTERS, SECTIONS, filterChapters, getChapter } from '../data/index.js';

const FILTERS = [
  { id: 'all', label: 'Tous' },
  { id: 'todo', label: 'À faire' },
  { id: 'done', label: 'Faits' },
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
    <aside className={`sidebar ${open ? 'is-open' : ''}`} aria-label="Programme des chapitres" aria-hidden={!open}>
      <div className="sidebar-head">
        <span className="sidebar-label">Programme</span>
        <div className="flex items-center gap-1">
          <kbd className="hidden sm:inline-flex">Ctrl+B</kbd>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Fermer le programme" title="Fermer">
            <X size={15} />
          </button>
        </div>
      </div>

      <div className="px-3 py-2 border-b border-line flex-none">
        <div className="relative">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-mut pointer-events-none" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="input w-full h-[28px] pl-7 pr-7 text-[12px]"
            placeholder="Filtrer les chapitres…"
            aria-label="Filtrer les chapitres"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-1 top-1/2 -translate-y-1/2 icon-btn w-6! h-6!"
              aria-label="Effacer le filtre"
            >
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      <div className="sidebar-filters" role="group" aria-label="Filtrer par statut">
        {FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`sidebar-filter ${active ? 'is-active' : ''}`}
              aria-pressed={active}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <div className="flex-1 min-h-0 pane-scroll">
        {filtered.length === 0 && (
          <div className="px-4 py-8 text-center">
            <p className="text-[12.5px] text-mut">
              {query.trim()
                ? `Aucun chapitre ne correspond à « ${query.trim()} ».`
                : 'Aucun chapitre pour ce filtre.'}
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
          const allDone = doneInPillar === chapters.length && chapters.length > 0;
          return (
            <section key={pillar.id} className="pillar-group">
              <button
                type="button"
                className="pillar-group-head"
                onClick={() => togglePillar(pillar.id)}
                aria-expanded={expanded}
                title={pillar.title}
              >
                <span className="pillar-roman">{ROMAN[idx] || pillar.number}</span>
                <span className="pillar-label">{pillar.short}</span>
                <span className={`pillar-count ${allDone ? 'is-complete' : ''}`}>
                  {doneInPillar}/{chapters.length}
                </span>
              </button>

              {expanded && (
                <div className="px-2.5 pb-2.5 space-y-0.5">
                  {chapters.map((ch) => {
                    const active = ch.id === currentId;
                    const done = !!completed[ch.id];
                    return (
                      <div key={ch.id}>
                        <div className={`chapter-link ${active ? 'is-active' : ''}`}>
                          <button
                            type="button"
                            onClick={() => onToggleComplete(ch.id)}
                            className="mt-[2px] shrink-0"
                            title={done ? 'Marquer comme à faire' : 'Marquer comme terminé'}
                            aria-label={done ? `Marquer le chapitre ${ch.number} comme à faire` : `Marquer le chapitre ${ch.number} comme terminé`}
                            aria-pressed={done}
                          >
                            {done
                              ? <CheckCircle2 size={14} style={{ color: 'var(--green)' }} />
                              : <Circle size={14} style={{ color: 'var(--text-muted)' }} />}
                          </button>
                          <button
                            type="button"
                            onClick={() => onSelectChapter(ch.id)}
                            className="flex-1 min-w-0 text-left flex items-baseline gap-2"
                          >
                            <span className="font-mono text-[11px] text-mut shrink-0 tabular">
                              {String(ch.number).padStart(2, '0')}
                            </span>
                            <span className="leading-snug">{ch.title}</span>
                          </button>
                        </div>

                        {active && (
                          <div className="ml-6 pl-2.5 mt-1 mb-1.5 border-l border-line space-y-0.5">
                            {SECTIONS.map((sec) => (
                              <button
                                key={sec.id}
                                type="button"
                                onClick={() => onSelectSection(sec.id)}
                                className={`subtab-btn ${section === sec.id ? 'is-active' : ''}`}
                              >
                                <span className="truncate">{sec.label}</span>
                                {sec.id === 'exercices' && (
                                  <span className="ml-auto font-mono text-[10.5px] opacity-65 tabular">
                                    {ch.exercices.length}
                                  </span>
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

      <div className="sidebar-foot">
        <span>{completedCount}/{CHAPTERS.length} · {pct}%</span>
        <button
          type="button"
          className="btn btn-ghost btn-xs"
          onClick={onResetProgress}
          title="Réinitialiser la progression"
        >
          <RotateCcw size={11} />
          Réinitialiser
        </button>
      </div>
    </aside>
  );
}
