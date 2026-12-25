import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Topbar from './components/Topbar.jsx';
import Sidebar from './components/Sidebar.jsx';
import CoursePanel from './components/CoursePanel.jsx';
import Workspace from './components/Workspace.jsx';
import { CHAPTERS, SECTIONS, getChapter } from './data/index.js';
import { useStoredState } from './lib/storage.js';

export const MATH_WORLDS = [
  { id: 'papier', label: 'Papier', group: 'light', title: 'Papier millimétré (clair)' },
  { id: 'cahier', label: 'Cahier', group: 'light', title: 'Cahier Seyès (encre indigo)' },
  { id: 'tableau', label: 'Tableau', group: 'dark', title: 'Tableau d’ardoise (sombre)' },
];

const WORLD_IDS = new Set(MATH_WORLDS.map((w) => w.id));

const DEFAULT_UI = {
  chapterId: 'ch1',
  section: 'essentiel',
  mode: 'split',
  rightTab: 'notes',
  canvasTab: 'plan',
  calcTab: 'simplexe',
  split: 54,
};

const MODES = ['cours', 'split', 'atelier'];
const RIGHT_TABS = ['notes', 'canvas', 'calc'];
const CANVAS_TABS = ['plan', 'graph', 'sketch'];
const CALC_TABS = ['simplexe', 'dual', 'ecarts'];

function clampSplit(v) {
  return Math.min(72, Math.max(32, v));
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
  const [storedWorld, setStoredWorld] = useStoredState('math-world', 'papier');
  const worldId = WORLD_IDS.has(storedWorld) ? storedWorld : 'papier';
  const worldMeta = MATH_WORLDS.find((w) => w.id === worldId) || MATH_WORLDS[0];
  const [rawProgress, setRawProgress] = useStoredState('progress', { completed: {}, visited: {} });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pending, setPending] = useState(null);
  const [dragging, setDragging] = useState(false);
  const nonceRef = useRef(0);
  const searchOpenRef = useRef(null);
  const mainRef = useRef(null);

  // Applique le monde visuel avant les effets de rendu canvas (qui lisent les variables CSS).
  useLayoutEffect(() => {
    document.documentElement.dataset.palette = worldId;
    document.documentElement.dataset.theme = worldMeta.group;
  }, [worldId, worldMeta.group]);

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

  useEffect(() => {
    setRawProgress((prev) => {
      const p = prev && typeof prev === 'object' ? prev : { completed: {}, visited: {} };
      if (p.visited && p.visited[ui.chapterId]) return p;
      return { ...p, completed: p.completed || {}, visited: { ...(p.visited || {}), [ui.chapterId]: true } };
    });
  }, [ui.chapterId, setRawProgress]);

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
    if (typeof window !== 'undefined' && !window.confirm('Réinitialiser toute la progression (chapitres maîtrisés et visités) ? Vos notes, tracés et calculs restent conservés.')) return;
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
      updateUi({ split: 32 });
    } else if (e.key === 'End') {
      e.preventDefault();
      updateUi({ split: 72 });
    }
  };

  const courseStyle = ui.mode === 'split'
    ? { flex: `0 0 calc(${ui.split}% - 5px)`, width: `calc(${ui.split}% - 5px)` }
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
        worldId={worldId}
        worlds={MATH_WORLDS}
        onSelectWorld={setStoredWorld}
      />

      <div className="flex flex-1 min-h-0 min-w-0 relative math-desk-bg">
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
          aria-label="Espace d’étude"
        >
          {ui.mode !== 'atelier' && (
            <section className="course-pane" style={courseStyle} aria-label="Cours de Recherche Opérationnelle">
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
              aria-label="Ajuster la largeur entre le cours et la table de travail"
              aria-valuemin={32}
              aria-valuemax={72}
              aria-valuenow={Math.round(ui.split)}
              tabIndex={0}
              onPointerDown={startDrag}
              onKeyDown={onSplitterKey}
              title="Glisser pour ajuster la largeur"
            >
              <span className="sr-only">Séparateur cours et table de travail</span>
            </div>
          )}

          {ui.mode !== 'cours' && (
            <section className="workspace-pane" style={workspaceStyle} aria-label="Table de travail mathématique">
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
                theme={worldId}
              />
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
