import { LineChart, Network, Pencil } from 'lucide-react';
import PlanEditor from './canvas/PlanEditor.jsx';
import GraphEditor from './canvas/GraphEditor.jsx';
import SketchEditor from './canvas/SketchEditor.jsx';

const TABS = [
  { id: 'plan', label: 'Plan 2D', icon: LineChart, hint: 'Tracer un programme linéaire à deux variables' },
  { id: 'graph', label: 'Graphe', icon: Network, hint: 'Dijkstra, Bellman-Ford et Kruskal' },
  { id: 'sketch', label: 'Croquis', icon: Pencil, hint: 'Dessin libre' },
];

export default function CanvasPanel({ tab, setTab, request, onConsumed, onDispatch, theme }) {
  const active = ['plan', 'graph', 'sketch'].includes(tab) ? tab : 'plan';
  return (
    <div className="flex flex-col h-full min-h-0">
      <div
        className="flex-none flex items-center border-b border-line px-2 gap-1"
        style={{ height: 36, background: 'var(--surface)' }}
        role="tablist"
        aria-label="Outils du canvas"
      >
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active === t.id}
              className={`panel-tab ${active === t.id ? 'is-active' : ''}`}
              onClick={() => setTab(t.id)}
              title={t.hint}
            >
              <Icon size={13} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>
      <div className="flex-1 min-h-0 overflow-hidden">
        {active === 'plan' && (
          <PlanEditor
            request={request?.tab === 'plan' ? request : null}
            onConsumed={onConsumed}
            onDispatch={onDispatch}
            theme={theme}
          />
        )}
        {active === 'graph' && (
          <GraphEditor
            request={request?.tab === 'graph' ? request : null}
            onConsumed={onConsumed}
            theme={theme}
          />
        )}
        {active === 'sketch' && <SketchEditor theme={theme} />}
      </div>
    </div>
  );
}
