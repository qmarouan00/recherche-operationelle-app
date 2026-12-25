import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Topbar from './components/Topbar.jsx';
import Sidebar from './components/Sidebar.jsx';
import CoursePanel from './components/CoursePanel.jsx';
import Workspace from './components/Workspace.jsx';
import { CHAPTERS, SECTIONS, getChapter } from './data/index.js';
import { useStoredState, loadStored } from './lib/storage.js';

export const PALETTES = [
  { id: 'obsidian', name: 'Obsidian', group: 'dark', swatches: ['#0b0d12', '#181c26', '#4f8ef7'] },
  { id: 'roast', name: 'Roast', group: 'dark', swatches: ['#100d0b', '#201a16', '#e09145'] },
  { id: 'lagoon', name: 'Lagoon', group: 'dark', swatches: ['#06141a', '#0f2933', '#2dd4bf'] },
  { id: 'ember', name: 'Ember', group: 'dark', swatches: ['#17100c', '#2a1c15', '#ff9d5c'] },
  { id: 'daylight', name: 'Daylight', group: 'light', swatches: ['#fafbfd', '#e6eaf1', '#2563eb'] },
  { id: 'cahier', name: 'Cahier', group: 'light', swatches: ['#f7f3eb', '#eee7d9', '#a65317'] },
  { id: 'sage', name: 'Sage', group: 'light', swatches: ['#f2f7ef', '#e2eddc', '#237a4b'] },
  { id: 'mist', name: 'Mist', group: 'light', swatches: ['#eff5f9', '#deebf1', '#0d7480'] },
  { id: 'chalk', name: 'Chalk', group: 'light', swatches: ['#fbfbf8', '#efede6', '#b83a24'] },
];

const PALETTE_IDS = new Set(PALETTES.map((p) => p.id));

const DEFAULT_UI = {
  chapterId: 'ch1',
  section: 'essentiel',
  mode: 'split',
  rightTab: 'notes',
  canvasTab: 'plan',
  calcTab: 'simplexe',
  split: 50,
};

const MODES = ['cours', 'split', 'atelier'];
const RIGHT_TABS = ['notes', 'canvas', 'calc'];
const CANVAS_TABS = ['plan', 'graph', 'sketch'];
const CALC_TABS = ['simplexe', 'dual', 'ecarts'];

function clampSplit(v) {
  return Math.min(72, Math.max(30, v));
}

function normalizeUi(raw) {
  const u = raw && typeof raw === 'object' ? raw : {};
  return {
    chapterId: getChapter(u.chapterId) ? u.chapterId : DEFAULT_UI.chapterId,
    section: SECTIONS.some((s) => s.id === u.section) ? u.section : DEFAULT_UI.section,
    mode: MODES.includes(u.mode) ? u.mode : DEFAULT_UI.mode,
    rightTab: RIGHT_TABS.includes(u.rightTab) ? u.rightTab : DEFAULT_UI.rightTab,
    canvasTab: CANVAS_TABS.includes(u.canvasTab) ? u.canvasTab : DEFAULT_UI.canvasTab,
    calcTab: CALC_TABS.includes(u.calcTab) ? u.calcTab : DEFAULT_UI.calcTab,
    split: Number.isFinite(u.split) ? clampSplit(u.split) : DEFAULT_UI.split,
  };
}

export default function App() {
  const [storedUi, setStoredUi] = useStoredState('ui', DEFAULT_UI);
  const ui = useMemo(() => normalizeUi(storedUi), [storedUi]);
  const [storedPalette, setStoredPalette] = useStoredState('palette', () => {
    const legacy = loadStored('theme', 'dark');
    return legacy === 'light' ? 'daylight' : 'obsidian';
  });
  const paletteId = PALETTE_IDS.has(storedPalette) ? storedPalette : 'obsidian';
  const paletteMeta = PALETTES.find((p) => p.id === paletteId) || PALETTES[0];
  const [rawProgress, setRawProgress] = useStoredState('progress', { completed: {}, visited: {} });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pending, setPending] = useState(null);
  const [dragging, setDragging] = useState(false);
  const nonceRef = useRef(0);
  const searchOpenRef = useRef(null);
  const mainRef = useRef(null);

  // Applique la palette avant les effets des canvas (qui lisent les variables CSS).
  useLayoutEffect(() => {
    document.documentElement.dataset.palette = paletteId;
    document.documentElement.dataset.theme = paletteMeta.group;
  }, [paletteId, paletteMeta.group]);

  const progress = useMemo(() => ({
    completed: rawProgress?.completed && typeof rawProgress.completed === 'object' ? rawProgress.completed : {},
    visited: rawProgress?.visited && typeof rawProgress.visited === 'object' ? rawProgress.visited : {},
  }), [rawProgress]);

  const chapter = getChapter(ui.chapterId) || CHAPTERS[0];
  const completedCount = CHAPTERS.filter((c) => progress.completed[c.id]).length;

  const updateUi = (patch) => {
    setStoredUi((prev) => {
      const cur = normalizeUi(prev);
      const next = typeof patch === 'function' ? patch(cur) : patch;
      return normalizeUi({ ...cur, ...next });
    });
  };

  // Marque le chapitre courant comme visité
  useEffect(() => {
    setRawProgress((prev) => {
      const p = prev && typeof prev === 'object' ? prev : { completed: {}, visited: {} };
      if (p.visited && p.visited[ui.chapterId]) return p;
      return { ...p, completed: p.completed || {}, visited: { ...(p.visited || {}), [ui.chapterId]: true } };
    });
  }, [ui.chapterId, setRawProgress]);

  // Raccourcis clavier : « / » (recherche), « Ctrl+B » (tiroir programme), « Esc » (fermer)
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setSidebarOpen((v) => !v);
        return;
      }
      if (e.key === 'Escape' && sidebarOpen) {
        setSidebarOpen(false);
        return;
      }
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      const tag = t?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t?.isContentEditable) return;
      e.preventDefault();
      searchOpenRef.current?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sidebarOpen]);

  // Pendant le glissement du séparateur : pas de sélection de texte
  useEffect(() => {
    if (!dragging) return undefined;
    const prevSelect = document.body.style.userSelect;
    const prevCursor = document.body.style.cursor;
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'col-resize';
    return () => {
      document.body.style.userSelect = prevSelect;
      document.body.style.cursor = prevCursor;
    };
  }, [dragging]);

  const selectChapter = (id) => {
    if (!getChapter(id)) return;
    updateUi((prev) => ({
      chapterId: id,
      mode: prev.mode === 'atelier' ? 'split' : prev.mode,
    }));
    setSidebarOpen(false);
  };

  const selectSection = (sec) => {
    if (!SECTIONS.some((s) => s.id === sec)) return;
    updateUi((prev) => ({
      section: sec,
      mode: prev.mode === 'atelier' ? 'split' : prev.mode,
    }));
    setSidebarOpen(false);
  };

  const selectFromSearch = (chapterId, section) => {
    if (!getChapter(chapterId)) return;
    updateUi((prev) => ({
      chapterId,
      section: SECTIONS.some((s) => s.id === section) ? section : prev.section,
      mode: prev.mode === 'atelier' ? 'split' : prev.mode,
    }));
    setSidebarOpen(false);
  };

  const toggleComplete = (id) => {
    setRawProgress((prev) => {
      const p = prev && typeof prev === 'object' ? prev : { completed: {}, visited: {} };
      const completed = { ...(p.completed || {}) };
      if (completed[id]) delete completed[id];
      else completed[id] = true;
      return { ...p, completed, visited: p.visited || {} };
    });
  };

  const resetProgress = () => {
    if (typeof window !== 'undefined' && !window.confirm('Réinitialiser toute la progression (chapitres terminés et chapitres visités) ? Les notes, le canvas et les calculateurs sont conservés.')) return;
    setRawProgress({ completed: {}, visited: {} });
  };

  const consumePending = () => setPending(null);

  const openWorkspace = (req) => {
    if (!req || !req.target) return;
    nonceRef.current += 1;
    setPending({ ...req, nonce: nonceRef.current });
    updateUi((prev) => {
      const next = { ...prev, mode: prev.mode === 'cours' ? 'split' : prev.mode };
      if (req.target === 'canvas') {
        next.rightTab = 'canvas';
        if (req.tab && CANVAS_TABS.includes(req.tab)) next.canvasTab = req.tab;
      } else if (req.target === 'calc') {
        next.rightTab = 'calc';
        next.calcTab = CALC_TABS.includes(req.tab) ? req.tab : 'simplexe';
      } else if (req.target === 'notes') {
        next.rightTab = 'notes';
      }
      return next;
    });
    setSidebarOpen(false);
  };

  const changeMode = (mode) => {
    if (!MODES.includes(mode)) return;
    updateUi({ mode });
  };

  const startDrag = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    if (window.innerWidth < 768) return;
    const rect = mainRef.current?.getBoundingClientRect();
    if (!rect) return;
    e.preventDefault();
    setDragging(true);
    const move = (ev) => {
      const rawPct = ((ev.clientX - rect.left) / rect.width) * 100;
      const pct = Math.round(clampSplit(rawPct) * 2) / 2;
      updateUi({ split: pct });
    };
    const up = () => {
      setDragging(false);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };

  const onSplitterKey = (e) => {
    const step = e.shiftKey ? 5 : 2;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      updateUi((prev) => ({ split: clampSplit(prev.split - step) }));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      updateUi((prev) => ({ split: clampSplit(prev.split + step) }));
    } else if (e.key === 'Home') {
      e.preventDefault();
      updateUi({ split: 30 });
    } else if (e.key === 'End') {
      e.preventDefault();
      updateUi({ split: 72 });
    }
  };

  const courseStyle = ui.mode === 'split'
    ? { flex: `0 0 calc(${ui.split}% - 3px)`, width: `calc(${ui.split}% - 3px)` }
    : { flex: '1 1 0%' };
  const workspaceStyle = { flex: '1 1 0%' };

  return (
    <div className="app-shell">
      <Topbar
        chapter={chapter}
        completedCount={completedCount}
        totalChapters={CHAPTERS.length}
        searchOpenRef={searchOpenRef}
        onSelectSearch={selectFromSearch}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        mode={ui.mode}
        onModeChange={changeMode}
        paletteId={paletteId}
        palettes={PALETTES}
        onSelectPalette={setStoredPalette}
      />

      <div className="flex flex-1 min-h-0 min-w-0 relative">
        {sidebarOpen && (
          <div
            className="sidebar-scrim"
            onClick={() => setSidebarOpen(false)}
            onPointerDown={(e) => e.preventDefault()}
            aria-hidden="true"
          />
        )}
        <Sidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          currentId={chapter.id}
          section={ui.section}
          completed={progress.completed}
          onSelectChapter={selectChapter}
          onSelectSection={selectSection}
          onToggleComplete={toggleComplete}
          onResetProgress={resetProgress}
        />

        <main
          ref={mainRef}
          className={`main-area ${ui.mode === 'split' ? 'is-split' : ''}`}
          aria-label="Espace de travail"
        >
          {ui.mode !== 'atelier' && (
            <section className="course-pane" style={courseStyle} aria-label="Cours">
              <CoursePanel
                key={`${chapter.id}:${ui.section}`}
                chapter={chapter}
                section={ui.section}
                completed={progress.completed}
                onToggleComplete={toggleComplete}
                onChangeSection={selectSection}
                onOpenWorkspace={openWorkspace}
                onNavigate={selectFromSearch}
              />
            </section>
          )}

          {ui.mode === 'split' && (
            <div
              className={`splitter ${dragging ? 'is-dragging' : ''}`}
              role="separator"
              aria-orientation="vertical"
              aria-label="Ajuster la largeur entre le cours et l’atelier"
              aria-valuemin={30}
              aria-valuemax={72}
              aria-valuenow={Math.round(ui.split)}
              tabIndex={0}
              onPointerDown={startDrag}
              onKeyDown={onSplitterKey}
              title="Glisser pour redimensionner (ou flèches gauche / droite)"
            >
              <span className="sr-only">Séparateur cours / atelier</span>
            </div>
          )}

          {ui.mode !== 'cours' && (
            <section className="workspace-pane" style={workspaceStyle} aria-label="Atelier interactif">
              <Workspace
                chapter={chapter}
                rightTab={ui.rightTab}
                onRightTabChange={(tab) => updateUi({ rightTab: tab })}
                canvasTab={ui.canvasTab}
                onCanvasTabChange={(tab) => updateUi({ canvasTab: tab })}
                calcTab={ui.calcTab}
                onCalcTabChange={(tab) => updateUi({ calcTab: tab })}
                request={pending}
                onConsumed={consumePending}
                onDispatch={openWorkspace}
                theme={paletteId}
              />
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
