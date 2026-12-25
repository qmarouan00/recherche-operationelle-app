import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Menu, Search, X, Sun, Moon, BookOpen, Layers, PenLine, Sigma, Clock,
} from 'lucide-react';
import { searchChapters, getChapter, getPillar, SECTIONS } from '../data/index.js';

const MODES = [
  { id: 'cours', label: 'Cours', icon: BookOpen, title: 'Cours seul' },
  { id: 'split', label: 'Scindé', icon: Layers, title: 'Cours et atelier côte à côte' },
  { id: 'atelier', label: 'Atelier', icon: PenLine, title: 'Atelier seul (notes, canvas, calculateurs)' },
];

export default function Topbar({
  chapter, completedCount, totalChapters, searchRef, onSelectSearch,
  onToggleSidebar, mode, onModeChange, theme, onToggleTheme,
}) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const pillar = getPillar(chapter.pillarId);
  const results = useMemo(() => {
    if (!query.trim()) return [];
    return searchChapters(query).slice(0, 7).map((r) => ({
      ...r,
      chapter: getChapter(r.chapterId),
    }));
  }, [query]);

  useEffect(() => {
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, []);

  const pick = (r) => {
    onSelectSearch(r.chapterId, r.section);
    setQuery('');
    setOpen(false);
    searchRef?.current?.blur();
  };

  const submit = (e) => {
    e.preventDefault();
    if (results.length) pick(results[0]);
  };

  const pct = Math.round((completedCount / totalChapters) * 100);

  return (
    <header className="topbar">
      <button
        className="icon-btn"
        onClick={onToggleSidebar}
        title="Afficher ou masquer le menu des chapitres"
        aria-label="Afficher ou masquer le menu des chapitres"
      >
        <Menu size={19} />
      </button>

      <div className="flex items-center gap-2.5 min-w-0 shrink-0">
        <div className="accent-grad w-8 h-8 rounded-[9px] flex items-center justify-center text-white shadow-sm shrink-0">
          <Sigma size={18} strokeWidth={2.5} />
        </div>
        <div className="leading-tight hidden md:block">
          <div className="text-[14px] font-extrabold tracking-tight text-ink whitespace-nowrap">RO Academy</div>
          <div className="text-[10px] text-mut font-medium whitespace-nowrap">Recherche Opérationnelle · SMI-S5</div>
        </div>
      </div>

      <div className="hidden xl:flex items-center gap-1.5 text-[11.5px] text-mut min-w-0 ml-1 pl-3 border-l border-line">
        <span className="truncate max-w-[180px]" title={pillar?.title}>{pillar?.short || pillar?.title}</span>
        <span className="text-line2">/</span>
        <span className="font-semibold text-ink2 whitespace-nowrap">Chapitre {chapter.number}</span>
      </div>

      <form ref={wrapRef} onSubmit={submit} className="relative flex-1 min-w-0 max-w-md mx-auto">
        <Search size={15} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-mut pointer-events-none" />
        <input
          ref={searchRef}
          type="search"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') { setQuery(''); setOpen(false); e.currentTarget.blur(); }
          }}
          className="input w-full h-8 pl-8 pr-8 text-[12.5px] bg-panel2"
          placeholder="Rechercher un chapitre, un théorème, un exercice…"
          aria-label="Recherche globale dans le cours"
        />
        {query ? (
          <button
            type="button"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 icon-btn w-6! h-6!"
            onClick={() => { setQuery(''); setOpen(false); searchRef?.current?.focus(); }}
            aria-label="Effacer la recherche"
          >
            <X size={13} />
          </button>
        ) : (
          <kbd className="absolute right-2 top-1/2 -translate-y-1/2 hidden lg:inline-block pointer-events-none">/</kbd>
        )}

        {open && query.trim() && (
          <div
            className="absolute left-0 right-0 top-[38px] z-50 card p-1.5 pop-in max-h-[62vh] overflow-y-auto"
            style={{ boxShadow: 'var(--shadow-pop)', background: 'var(--c-panel)' }}
          >
            {results.length === 0 ? (
              <div className="px-3 py-4 text-[12px] text-mut">
                Aucun résultat pour « {query.trim()} ». Essayez un mot-clé plus court (simplexe, dual, Kruskal…).
              </div>
            ) : (
              <>
                <div className="px-2.5 pt-1 pb-1.5 flex items-center justify-between gap-2">
                  <span className="lbl">Aller directement</span>
                  <span className="text-[10.5px] text-mut">{results.length} résultat{results.length > 1 ? 's' : ''}</span>
                </div>
                {results.map((r) => {
                  const sec = SECTIONS.find((s) => s.id === r.section);
                  const p = getPillar(r.chapter.pillarId);
                  return (
                    <button
                      key={r.chapterId + r.section}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => pick(r)}
                      className="w-full text-left rounded-lg px-2.5 py-2 hover:bg-panel2 flex items-start gap-2.5 transition-colors"
                    >
                      <span className="chip chip-accent mt-0.5 shrink-0">Ch.{r.chapter.number}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[12.5px] font-semibold text-ink leading-snug">{r.chapter.title}</span>
                        <span className="block text-[10.5px] text-mut mt-0.5 truncate">
                          {p?.short} · {sec?.icon} {sec?.label}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </>
            )}
          </div>
        )}
      </form>

      <div className="shrink-0">
        <div className="seg" role="tablist" aria-label="Disposition de l’espace de travail">
          {MODES.map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                className={mode === m.id ? 'is-active' : ''}
                onClick={() => onModeChange(m.id)}
                title={m.title}
                aria-selected={mode === m.id}
              >
                <Icon size={13} />
                <span className="hidden lg:inline">{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <div className="hidden sm:block shrink-0">
          <div
            className="chip chip-accent"
            title={`${completedCount} chapitre${completedCount > 1 ? 's' : ''} terminé${completedCount > 1 ? 's' : ''} sur ${totalChapters}`}
          >
            <Clock size={11} />
            {completedCount}/{totalChapters} · {pct}%
          </div>
        </div>
        <button
          className="icon-btn"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Passer en thème clair' : 'Passer en thème sombre'}
          aria-label={theme === 'dark' ? 'Passer en thème clair' : 'Passer en thème sombre'}
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>
    </header>
  );
}
