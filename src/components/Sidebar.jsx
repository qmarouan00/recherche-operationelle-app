import { useMemo, useState } from 'react';
import {
  Search, X, CheckCircle2, Circle, ChevronDown, ChevronRight, RotateCcw, Flame, Trophy,
} from 'lucide-react';
import { PILLARS, CHAPTERS, SECTIONS, filterChapters, getChapter } from '../data/index.js';

const FILTERS = [
  { id: 'all', label: 'Tous' },
  { id: 'todo', label: 'À faire' },
  { id: 'done', label: 'Terminés' },
  { id: 'exam', label: 'Examen' },
];

export default function Sidebar({
  currentId, section, completed, onSelectChapter, onSelectSection,
  onToggleComplete, onResetProgress,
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
    <aside className="sidebar is-open" aria-label="Navigation des chapitres">
      <div className="p-3 pb-2 flex-none space-y-2.5 border-b border-line">
        <div className="relative">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-mut pointer-events-none" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="input w-full h-8 pl-8 pr-7 text-[12.5px]"
            placeholder="Filtrer les chapitres…"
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

        <div className="flex items-center gap-1.5 flex-wrap">
          {FILTERS.map((f) => {
            const active = filter === f.id;
            const count = f.id === 'all' ? CHAPTERS.length
              : f.id === 'todo' ? CHAPTERS.length - completedCount
                : f.id === 'done' ? completedCount : 1;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`chip ${active ? (f.id === 'exam' ? 'chip-amber' : 'chip-accent') : ''}`}
                style={{ cursor: 'pointer' }}
                aria-pressed={active}
              >
                {f.id === 'exam' && <Flame size={11} />}
                {f.label}
                <span className="opacity-60 font-mono">{count}</span>
              </button>
            );
          })}
        </div>

        <div>
          <div className="flex items-center justify-between text-[11px] mb-1">
            <span className="font-semibold text-ink2 flex items-center gap-1.5"><Trophy size={12} className="text-accent2" /> Progression du cours</span>
            <span className="font-mono text-mut">{completedCount}/{CHAPTERS.length} · {pct}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-panel3 overflow-hidden">
            <div className="h-full accent-grad rounded-full transition-all duration-300" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 pane-scroll px-3 py-3 space-y-2.5">
        {filtered.length === 0 && (
          <div className="card p-4 text-center">
            <div className="text-[12.5px] font-semibold text-ink">Aucun chapitre trouvé</div>
            <p className="text-[11.5px] text-mut mt-1 leading-relaxed">
              {query.trim()
                ? `Aucun chapitre ne correspond à « ${query.trim()} » avec ce filtre.`
                : 'Aucun chapitre ne correspond à ce filtre.'}
            </p>
            <button type="button" className="btn btn-xs mt-2.5" onClick={resetFilters}>Tout afficher</button>
          </div>
        )}

        {PILLARS.map((pillar) => {
          const chapters = pillar.chapters.map(getChapter).filter((c) => c && allowed.has(c.id));
          if (!chapters.length) return null;
          const expanded = forcedOpen || openPillars[pillar.id] !== false;
          const doneInPillar = chapters.filter((c) => completed[c.id]).length;
          return (
            <section key={pillar.id} className="acc-item" style={{ background: 'var(--c-panel)' }}>
              <button
                type="button"
                className="acc-head"
                onClick={() => togglePillar(pillar.id)}
                aria-expanded={expanded}
                title={pillar.description}
              >
                <span
                  className="w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-extrabold font-mono shrink-0 mt-0.5"
                  style={{
                    background: 'color-mix(in srgb, var(--c-accent) 14%, transparent)',
                    color: 'var(--c-accent)',
                    border: '1px solid color-mix(in srgb, var(--c-accent) 30%, transparent)',
                  }}
                >
                  {pillar.number}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-[11px] font-extrabold uppercase tracking-[0.06em] text-ink leading-snug">
                    {pillar.short}
                  </span>
                  <span className="block text-[10.5px] text-mut leading-snug mt-0.5 line-clamp-1">
                    {pillar.title}
                  </span>
                </span>
                <span className="flex items-center gap-1.5 shrink-0 mt-0.5">
                  <span className="text-[10.5px] font-mono text-mut">{doneInPillar}/{chapters.length}</span>
                  {expanded ? <ChevronDown size={15} className="text-mut" /> : <ChevronRight size={15} className="text-mut" />}
                </span>
              </button>

              {expanded && (
                <div className="px-2 pb-2 space-y-1.5">
                  {chapters.map((ch) => {
                    const active = ch.id === currentId;
                    const done = !!completed[ch.id];
                    return (
                      <div
                        key={ch.id}
                        className={`rounded-[10px] border transition-colors ${active ? 'border-accent bg-panel' : 'border-line bg-panel2/40 hover:border-line2'}`}
                        style={active ? { boxShadow: '0 0 0 1px color-mix(in srgb, var(--c-accent) 35%, transparent)' } : undefined}
                      >
                        <div className="flex items-start gap-1.5 p-2">
                          <button
                            type="button"
                            onClick={() => onToggleComplete(ch.id)}
                            className="mt-[2px] shrink-0 rounded-full transition-transform hover:scale-110"
                            title={done ? 'Marquer ce chapitre comme à faire' : 'Marquer ce chapitre comme terminé'}
                            aria-label={done ? `Marquer le chapitre ${ch.number} comme à faire` : `Marquer le chapitre ${ch.number} comme terminé`}
                            aria-pressed={done}
                          >
                            {done
                              ? <CheckCircle2 size={17} style={{ color: 'var(--c-good)' }} />
                              : <Circle size={17} style={{ color: 'var(--c-mut)' }} />}
                          </button>
                          <button
                            type="button"
                            onClick={() => onSelectChapter(ch.id)}
                            className="flex-1 min-w-0 text-left"
                          >
                            <span className="flex items-start gap-1.5">
                              <span
                                className="shrink-0 mt-[1px] text-[9.5px] font-mono font-bold px-1.5 py-[1px] rounded"
                                style={{
                                  color: active ? 'var(--c-accent)' : 'var(--c-mut)',
                                  background: active ? 'color-mix(in srgb, var(--c-accent) 12%, transparent)' : 'var(--c-panel3)',
                                }}
                              >
                                {String(ch.number).padStart(2, '0')}
                              </span>
                              <span className={`text-[12px] font-semibold leading-snug ${active ? 'text-ink' : 'text-ink2'}`}>
                                {ch.title}
                              </span>
                            </span>
                            <span className="block text-[10.5px] text-mut leading-snug mt-1 line-clamp-2 pl-[26px]">
                              {ch.subtitle}
                            </span>
                          </button>
                        </div>

                        {active && (
                          <div className="px-2 pb-2 pt-1.5 space-y-0.5 border-t border-line">
                            {SECTIONS.map((sec) => (
                              <button
                                key={sec.id}
                                type="button"
                                onClick={() => onSelectSection(sec.id)}
                                className={`subtab-btn ${section === sec.id ? 'is-active' : ''}`}
                                title={sec.hint}
                              >
                                <span className="text-[12px] leading-none">{sec.icon}</span>
                                <span className="truncate">{sec.label}</span>
                                {sec.id === 'exercices' && (
                                  <span className="ml-auto text-[10px] font-mono opacity-70">{ch.exercices.length}</span>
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

      <div className="flex-none border-t border-line px-3 py-2.5 flex items-center justify-between gap-2">
        <div className="text-[10.5px] text-mut leading-tight">
          <span className="block font-semibold text-ink2">Session normale 2025–2026</span>
          <span>SMI-S5 · 5 piliers · 9 chapitres</span>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-xs"
          onClick={onResetProgress}
          title="Réinitialiser toute la progression (cases cochées)"
        >
          <RotateCcw size={12} />
          <span className="hidden xl:inline">Réinitialiser</span>
        </button>
      </div>
    </aside>
  );
}
