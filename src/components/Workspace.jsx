import { NotebookPen, Compass, Calculator } from 'lucide-react';
import NotesPanel from './NotesPanel.jsx';
import CanvasPanel from './CanvasPanel.jsx';
import CalculatorsPanel from './CalculatorsPanel.jsx';

const TABS = [
  { id: 'notes', label: 'Cahier', icon: NotebookPen, hint: 'Fiche Markdown et formules du chapitre' },
  { id: 'canvas', label: 'Tracés', icon: Compass, hint: 'Plan 2D, graphes et croquis' },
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
    <section className="desk-panel" aria-label="Table de travail mathématique">
      <div className="desk-header">
        <div className="seg" role="tablist" aria-label="Outils de la table de travail">
          {TABS.map((t) => {
            const Icon = t.icon;
            const on = active === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={on}
                className={on ? 'is-active' : ''}
                onClick={() => onRightTabChange(t.id)}
                title={t.hint}
              >
                <Icon size={14} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
        <span className="hidden lg:inline-block font-serif-math text-[13px] text-mut truncate">
          Table de travail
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
