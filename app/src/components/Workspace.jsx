import { FileText, Shapes, Calculator } from 'lucide-react';
import NotesPanel from './NotesPanel.jsx';
import CanvasPanel from './CanvasPanel.jsx';
import CalculatorsPanel from './CalculatorsPanel.jsx';

const TABS = [
  { id: 'notes', label: 'Bloc-notes', icon: FileText, hint: 'Fiche Markdown du chapitre courant' },
  { id: 'canvas', label: 'Canvas', icon: Shapes, hint: 'Plan 2D, graphe et croquis' },
  { id: 'calc', label: 'Calculateurs', icon: Calculator, hint: 'Simplexe, dual et écarts complémentaires' },
];

export default function Workspace({
  chapter, rightTab, onRightTabChange,
  canvasTab, onCanvasTabChange,
  calcTab, onCalcTabChange,
  request, onConsumed, onDispatch, theme,
}) {
  const active = ['notes', 'canvas', 'calc'].includes(rightTab) ? rightTab : 'notes';
  return (
    <section
      className="flex flex-col h-full min-h-0 flex-1 min-w-0"
      style={{ background: 'var(--c-bg)' }}
      aria-label="Atelier interactif"
    >
      <div
        className="flex-none flex items-center border-b border-line px-2 gap-0.5"
        style={{ background: 'var(--c-panel)', minHeight: 42 }}
        role="tablist"
        aria-label="Outils de l’atelier"
      >
        {TABS.map((t) => {
          const Icon = t.icon;
          const on = active === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={on}
              className={`panel-tab flex-1 h-10! justify-center ${on ? 'is-active' : ''}`}
              onClick={() => onRightTabChange(t.id)}
              title={t.hint}
            >
              <Icon size={14} />
              <span>{t.label}</span>
            </button>
          );
        })}
        <span className="hidden lg:inline-flex ml-1.5 shrink-0" title="Chaque outil mémorise automatiquement son état dans le navigateur">
          <span className="chip chip-accent">Atelier</span>
        </span>
      </div>

      <div className="flex-1 min-h-0 overflow-hidden">
        {active === 'notes' && (
          <div className="h-full min-h-0">
            <NotesPanel chapter={chapter} />
          </div>
        )}
        {active === 'canvas' && (
          <CanvasPanel
            tab={canvasTab}
            setTab={onCanvasTabChange}
            request={request?.target === 'canvas' ? request : null}
            onConsumed={onConsumed}
            onDispatch={onDispatch}
            theme={theme}
          />
        )}
        {active === 'calc' && (
          <CalculatorsPanel
            tab={calcTab}
            setTab={onCalcTabChange}
            request={request?.target === 'calc' ? request : null}
            onConsumed={onConsumed}
            onDispatch={onDispatch}
          />
        )}
      </div>
    </section>
  );
}
