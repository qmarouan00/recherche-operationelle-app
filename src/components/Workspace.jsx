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
      style={{ background: 'var(--bg)' }}
      aria-label="Atelier interactif"
    >
      <div className="pg-toolbar" role="tablist" aria-label="Outils de l’atelier">
        <div className="flex items-center h-full gap-1 min-w-0">
          {TABS.map((t) => {
            const Icon = t.icon;
            const on = active === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={on}
                className={`panel-tab ${on ? 'is-active' : ''}`}
                onClick={() => onRightTabChange(t.id)}
                title={t.hint}
              >
                <Icon size={13} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
        <span className="hidden lg:inline-block font-mono text-[11px] text-mut truncate">
          Ch.{chapter.number}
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
