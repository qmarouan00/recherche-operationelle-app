import { useEffect, useMemo, useRef, useState } from 'react';
import { PanelLeft, Search, X, Palette, Check } from 'lucide-react';
import { searchChapters, getChapter, getPillar, SECTIONS } from '../data/index.js';

const MODES = [
  { id: 'cours', label: 'Cours', title: 'Cours seul' },
  { id: 'split', label: 'Scindé', title: 'Cours et atelier côte à côte' },
  { id: 'atelier', label: 'Atelier', title: 'Atelier seul (notes, canvas, calculateurs)' },
];

export default function Topbar({
  chapter, completedCount, totalChapters, searchOpenRef, onSelectSearch,
  sidebarOpen, onToggleSidebar, mode, onModeChange, paletteId, palettes, onSelectPalette,
}) {
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const searchWrapRef = useRef(null);
  const inputRef = useRef(null);
  const paletteWrapRef = useRef(null);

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
      setPaletteOpen(false);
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
      if (paletteWrapRef.current && !paletteWrapRef.current.contains(e.target)) {
        setPaletteOpen(false);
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

  const darkPalettes = palettes.filter((p) => p.group === 'dark');
  const lightPalettes = palettes.filter((p) => p.group === 'light');

  return (
    <header className="topbar">
      {/* Moitié gauche : programme + marque + fil d'Ariane */}
      <div className="topbar-left">
        <div className="topbar-brand-group">
          <button
            type="button"
            className={`icon-btn ${sidebarOpen ? 'is-active' : ''}`}
            onClick={onToggleSidebar}
            title="Afficher le programme (Ctrl+B)"
            aria-label="Afficher le programme"
            aria-expanded={sidebarOpen}
          >
            <PanelLeft size={16} />
          </button>
          <span className="brand-name">RO Academy</span>
        </div>

        <nav className="hidden md:flex items-center gap-2 min-w-0" aria-label="Fil d’Ariane">
          <span className="breadcrumb-current">
            {chapter.number}. {chapter.title}
          </span>
        </nav>
      </div>

      {/* Moitié droite : mode d'affichage + recherche + progression + thèmes */}
      <div className="topbar-right-zone">
        <div className="seg" role="tablist" aria-label="Mode d’affichage">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              className={mode === m.id ? 'is-active' : ''}
              onClick={() => onModeChange(m.id)}
              title={m.title}
              aria-selected={mode === m.id}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="topbar-right">
          {/* Recherche discrète (icône → champ extensible) */}
          <form ref={searchWrapRef} onSubmit={submit} className="relative flex items-center">
            {!searchOpen ? (
              <button
                type="button"
                className="icon-btn"
                onClick={() => {
                  setSearchOpen(true);
                  setPaletteOpen(false);
                  requestAnimationFrame(() => inputRef.current?.focus());
                }}
                title="Rechercher (/)"
                aria-label="Rechercher dans le cours"
                aria-expanded={false}
              >
                <Search size={15} />
              </button>
            ) : (
              <div className="relative flex items-center w-[210px] sm:w-[240px]">
                <Search size={13} className="absolute left-2.5 text-mut pointer-events-none" />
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
                  className="input w-full h-[28px] pl-7 pr-7 text-[12px]"
                  placeholder="Rechercher…"
                  aria-label="Rechercher dans le cours"
                />
                {query ? (
                  <button
                    type="button"
                    className="absolute right-1 icon-btn w-6! h-6!"
                    onClick={() => { setQuery(''); inputRef.current?.focus(); }}
                    aria-label="Effacer"
                  >
                    <X size={12} />
                  </button>
                ) : (
                  <kbd className="absolute right-1.5 pointer-events-none">/</kbd>
                )}
              </div>
            )}

            {searchOpen && query.trim() && (
              <div
                className="absolute right-0 top-[36px] w-[320px] max-w-[90vw] z-50 card p-1.5 pop-in max-h-[60vh] overflow-y-auto"
                style={{ boxShadow: 'var(--shadow-elevated)' }}
              >
                {results.length === 0 ? (
                  <div className="px-3 py-3 text-[12px] text-mut">
                    Aucun résultat pour « {query.trim()} ».
                  </div>
                ) : (
                  <>
                    <div className="px-2 py-1 flex items-center justify-between text-[10.5px] text-mut">
                      <span className="uppercase tracking-wider font-semibold">Résultats</span>
                      <span className="font-mono tabular">{results.length}</span>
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
                          className="w-full text-left rounded-[3px] px-2 py-1.5 hover:bg-panel2 flex items-start gap-2 transition-colors"
                        >
                          <span className="font-mono text-[11px] text-accent mt-0.5 shrink-0">
                            {String(r.chapter.number).padStart(2, '0')}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[12.5px] font-medium text-ink leading-snug truncate">
                              {r.chapter.title}
                            </span>
                            <span className="block text-[11px] text-mut truncate">
                              {p?.short} · {sec?.label}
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

          {/* Compteur de progression discret */}
          <span
            className="hidden sm:inline-flex items-center font-mono text-[11.5px] tabular text-mut px-2 h-[26px] rounded-[3px] border border-line"
            title={`${completedCount} chapitre${completedCount > 1 ? 's' : ''} terminé${completedCount > 1 ? 's' : ''} sur ${totalChapters}`}
          >
            {completedCount}/{totalChapters}
          </span>

          {/* Sélecteur de palettes (style Java Academy) */}
          <div ref={paletteWrapRef} className="relative">
            <button
              type="button"
              className={`icon-btn ${paletteOpen ? 'is-active' : ''}`}
              onClick={() => { setPaletteOpen((v) => !v); setSearchOpen(false); }}
              title="Thèmes et palettes"
              aria-label="Choisir un thème"
              aria-expanded={paletteOpen}
            >
              <Palette size={15} />
            </button>

            {paletteOpen && (
              <div className="theme-popover pop-in" role="menu" aria-label="Palettes de couleurs">
                <div className="theme-group-label">Sombre</div>
                <div className="theme-grid">
                  {darkPalettes.map((p) => {
                    const active = p.id === paletteId;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={active}
                        className={`theme-option ${active ? 'is-active' : ''}`}
                        onClick={() => { onSelectPalette(p.id); setPaletteOpen(false); }}
                      >
                        <span className="theme-swatches" aria-hidden="true">
                          {p.swatches.map((c, idx) => <span key={idx} style={{ background: c }} />)}
                        </span>
                        <span className="flex-1 truncate">{p.name}</span>
                        {active && <Check size={12} style={{ color: 'var(--accent)' }} />}
                      </button>
                    );
                  })}
                </div>

                <div className="theme-group-label">Clair</div>
                <div className="theme-grid">
                  {lightPalettes.map((p) => {
                    const active = p.id === paletteId;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={active}
                        className={`theme-option ${active ? 'is-active' : ''}`}
                        onClick={() => { onSelectPalette(p.id); setPaletteOpen(false); }}
                      >
                        <span className="theme-swatches" aria-hidden="true">
                          {p.swatches.map((c, idx) => <span key={idx} style={{ background: c }} />)}
                        </span>
                        <span className="flex-1 truncate">{p.name}</span>
                        {active && <Check size={12} style={{ color: 'var(--accent)' }} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
