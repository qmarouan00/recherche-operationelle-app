import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Topbar from './components/Topbar.jsx';
import Sidebar from './components/Sidebar.jsx';
import CoursePanel from './components/CoursePanel.jsx';
import Workspace from './components/Workspace.jsx';
import { CHAPTERS, SECTIONS, getChapter } from './data/index.js';
import { useStoredState } from './lib/storage.js';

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
  const [storedTheme, setStoredTheme] = useStoredState('theme', 'dark');
  const theme = storedTheme === 'light' ? 'light' : 'dark';
  const [rawProgress, setRawProgress] = useStoredState('progress', { completed: {}, visited: {} });
  const [sidebarOpen, setSidebarOpen] = useState(() => (typeof window === 'undefined' ? true : window.innerWidth >= 1024));
  const [pending, setPending] = useState(null);
  const [dragging, setDragging] = useState(false);
  const nonceRef = useRef(0);
  const searchRef = useRef(null);
  const mainRef = useRef(null);

  // Le thème doit être appliqué avant les effets des canvas (palette lue dans les variables CSS).
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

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

  // Raccourci « / » : focus sur la recherche globale
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      const tag = t?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t?.isContentEditable) return;
      e.preventDefault();
      searchRef.current?.focus();
      searchRef.current?.select?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Ferme le tiroir latéral quand la fenêtre passe en mode mobile
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth < 1024) setSidebarOpen(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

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

  const closeSidebarOnMobile = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) setSidebarOpen(false);
  };

  const selectChapter = (id) => {
    if (!getChapter(id)) return;
    updateUi((prev) => ({
      chapterId: id,
      mode: prev.mode === 'atelier' ? 'split' : prev.mode,
    }));
    closeSidebarOnMobile();
  };

  const selectSection = (sec) => {
    if (!SECTIONS.some((s) => s.id === sec)) return;
    updateUi((prev) => ({
      section: sec,
      mode: prev.mode === 'atelier' ? 'split' : prev.mode,
    }));
    closeSidebarOnMobile();
  };

  const selectFromSearch = (chapterId, section) => {
    if (!getChapter(chapterId)) return;
    updateUi((prev) => ({
      chapterId,
      section: SECTIONS.some((s) => s.id === section) ? section : prev.section,
      mode: prev.mode === 'atelier' ? 'split' : prev.mode,
    }));
    closeSidebarOnMobile();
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

  // Ouvre l'atelier sur un outil précis et transmet la demande au composant concerné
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
    closeSidebarOnMobile();
  };

  const changeMode = (mode) => {
    if (!MODES.includes(mode)) return;
    updateUi({ mode });
  };

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    setStoredTheme(next);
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
    ? { flex: `0 0 calc(${ui.split}% - 4px)`, width: `calc(${ui.split}% - 4px)` }
    : { flex: '1 1 0%' };
  const workspaceStyle = { flex: '1 1 0%' };

  return (
    <div className="app-shell">
      <Topbar
        chapter={chapter}
        completedCount={completedCount}
        totalChapters={CHAPTERS.length}
        searchRef={searchRef}
        onSelectSearch={selectFromSearch}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        mode={ui.mode}
        onModeChange={changeMode}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <div className="flex flex-1 min-h-0 min-w-0 relative">
        {sidebarOpen && (
          <>
            <div
              className="sidebar-scrim"
              onClick={() => setSidebarOpen(false)}
              onPointerDown={(e) => e.preventDefault()}
              aria-hidden="true"
            />
            <Sidebar
              currentId={chapter.id}
              section={ui.section}
              completed={progress.completed}
              onSelectChapter={selectChapter}
              onSelectSection={selectSection}
              onToggleComplete={toggleComplete}
              onResetProgress={resetProgress}
            />
          </>
        )}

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
              title="Glisser pour redimensionner (ou utiliser les flèches gauche / droite)"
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
                theme={theme}
              />
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
