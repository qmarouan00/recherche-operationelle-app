import { useEffect, useMemo, useRef, useState } from 'react';
import { BookMarked, Search, X, BookOpen, Columns2, Compass } from 'lucide-react';
import { searchChapters, getChapter, getPillar, SECTIONS } from '../data/index.js';

const MODES = [
  { id: 'cours', label: 'Cours', icon: BookOpen, title: 'Lire le cours en pleine page' },
  { id: 'split', label: 'Cours & Table', icon: Columns2, title: 'Cours et table de travail côte à côte' },
  { id: 'atelier', label: 'Table', icon: Compass, title: 'Table de travail seule (notes, tracés, calculs)' },
];

function PolytopeMark() {
  return (
    <svg width="27" height="27" viewBox="0 0 64 64" aria-hidden="true" className="shrink-0">
      <rect width="64" height="64" rx="14" fill="#131c2e" />
      <rect x="2" y="2" width="60" height="60" rx="12" fill="none" stroke="#60a5fa" strokeOpacity="0.32" strokeWidth="2" />
      <path d="M14 13v37h37" fill="none" stroke="#94a3b8" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <polygon points="14,50 14,27 31,18 47,33 47,50" fill="#2563eb" fillOpacity="0.48" stroke="#60a5fa" strokeWidth="3.2" strokeLinejoin="round" />
      <line x1="17" y1="11" x2="52" y2="29" stroke="#f5b942" strokeWidth="2.8" strokeDasharray="4 3" strokeLinecap="round" />
      <circle cx="31" cy="18" r="5.5" fill="#f5b942" stroke="#131c2e" strokeWidth="2" />
    </svg>
  );
}

export default function Topbar({
  chapter, completedCount, totalChapters, searchOpenRef, onSelectSearch,
  sidebarOpen, onToggleSidebar, mode, onModeChange, worldId, worlds, onSelectWorld,
}) {
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchWrapRef = useRef(null);
  const inputRef = useRef(null);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    return searchChapters(query).slice(0, 7).map((r) => ({
      ...r,
      chapter: getChapter(r.chapterId),
    }));
  }, [query]);

  useEffect(() => {
    if (!searchOpenRef) return;
    searchOpenRef.current = () => {
      setSearchOpen(true);
      requestAnimationFrame(() => {
        inputRef.current?.focus();
        inputRef.current?.select?.();
      });
    };
  }, [searchOpenRef]);

  useEffect(() => {
    const onDown = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        if (!query.trim()) setSearchOpen(false);
      }
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [query]);

  const pick = (r) => {
    onSelectSearch(r.chapterId, r.section);
    setQuery('');
    setSearchOpen(false);
    inputRef.current?.blur();
  };

  const submit = (e) => {
    e.preventDefault();
    if (results.length) pick(results[0]);
  };

  return (
    <header className="math-header">
      {/* Gauche : Sommaire + Identité */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          className={`btn btn-xs ${sidebarOpen ? 'btn-primary' : ''}`}
          onClick={onToggleSidebar}
          aria-expanded={sidebarOpen}
          title="Ouvrir la table des matières"
        >
          <BookMarked size={14} />
          <span className="hidden sm:inline">Sommaire</span>
        </button>

        <div className="brand-mark">
          <PolytopeMark />
          <div className="hidden min-[460px]:block min-w-0">
            <div className="brand-title">RO Academy</div>
          </div>
        </div>

        <span className="hidden xl:inline-block text-[12.5px] text-mut truncate max-w-[260px] pl-2 border-l border-line">
          Chapitre {chapter.number} — {chapter.title}
        </span>
      </div>

      {/* Centre : Disposition Cours / Table */}
      <div className="seg" role="tablist" aria-label="Disposition de l’espace d’étude">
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
              <Icon size={14} />
              <span className="hidden md:inline">{m.label}</span>
            </button>
          );
        })}
      </div>

      {/* Droite : Recherche + Progression + 3 mondes mathématiques */}
      <div className="flex items-center gap-2 shrink-0">
        <form ref={searchWrapRef} onSubmit={submit} className="relative flex items-center">
          {!searchOpen ? (
            <button
              type="button"
              className="icon-btn"
              onClick={() => {
                setSearchOpen(true);
                requestAnimationFrame(() => inputRef.current?.focus());
              }}
              title="Rechercher un théorème, un algorithme ou un exercice"
              aria-label="Rechercher dans le cours"
              aria-expanded={false}
            >
              <Search size={16} />
            </button>
          ) : (
            <div className="relative flex items-center w-[200px] sm:w-[240px]">
              <Search size={14} className="absolute left-2.5 text-mut pointer-events-none" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setQuery('');
                    setSearchOpen(false);
                  }
                }}
                className="input w-full h-[30px] pl-8 pr-7 text-[12.5px]"
                placeholder="Simplexe, dual, Kruskal…"
                aria-label="Rechercher dans le cours"
              />
              {query && (
                <button
                  type="button"
                  className="absolute right-1 icon-btn w-6! h-6!"
                  onClick={() => { setQuery(''); inputRef.current?.focus(); }}
                  aria-label="Effacer la recherche"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          )}

          {searchOpen && query.trim() && (
            <div
              className="absolute right-0 top-[38px] w-[330px] max-w-[90vw] z-50 card p-2 pop-in max-h-[60vh] overflow-y-auto"
              style={{ boxShadow: 'var(--shadow-pop)' }}
            >
              {results.length === 0 ? (
                <div className="px-3 py-3 text-[12.5px] text-mut">
                  Aucun résultat pour « {query.trim()} ».
                </div>
              ) : (
                <div className="space-y-0.5">
                  {results.map((r) => {
                    const sec = SECTIONS.find((s) => s.id === r.section);
                    const p = getPillar(r.chapter.pillarId);
                    return (
                      <button
                        key={r.chapterId + r.section}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => pick(r)}
                        className="w-full text-left rounded-[8px] px-2.5 py-2 hover:bg-panel2 flex items-start gap-2.5 transition-colors"
                      >
                        <span className="font-serif-math font-bold text-[13px] text-accent mt-0.5 shrink-0">
                          Ch.{r.chapter.number}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13px] font-medium text-ink leading-snug truncate">
                            {r.chapter.title}
                          </span>
                          <span className="block text-[11.5px] text-mut truncate">
                            {p?.short} — {sec?.label}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </form>

        <span
          className="hidden lg:inline-flex items-center gap-2 px-2.5 h-[30px] rounded-[8px] border border-line bg-panel2 text-[12px] text-ink2 tabular"
          title={`${completedCount} chapitre${completedCount > 1 ? 's' : ''} maîtrisé${completedCount > 1 ? 's' : ''} sur ${totalChapters}`}
        >
          <span className="w-12 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
            <span
              className="block h-full rounded-full transition-all duration-300"
              style={{ width: `${Math.round((completedCount / totalChapters) * 100)}%`, background: 'var(--emerald)' }}
            />
          </span>
          <span className="font-medium">{completedCount}/{totalChapters}</span>
        </span>

        {/* Sélecteur des 3 mondes mathématiques : Papier · Cahier · Tableau */}
        <div className="seg hidden sm:inline-flex" role="group" aria-label="Surface de travail">
          {worlds.map((w) => (
            <button
              key={w.id}
              type="button"
              className={worldId === w.id ? 'is-active' : ''}
              onClick={() => onSelectWorld(w.id)}
              title={w.title}
              aria-pressed={worldId === w.id}
            >
              {w.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-xs sm:hidden"
          onClick={() => {
            const idx = worlds.findIndex((w) => w.id === worldId);
            onSelectWorld(worlds[(idx + 1) % worlds.length].id);
          }}
          title="Changer de surface (Papier / Cahier / Tableau)"
        >
          {worlds.find((w) => w.id === worldId)?.label}
        </button>
      </div>
    </header>
  );
}
