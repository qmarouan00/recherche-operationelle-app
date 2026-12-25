import { Sigma, Scale, ArrowLeftRight } from 'lucide-react';
import SimplexCalc from './calc/SimplexCalc.jsx';
import DualCalc from './calc/DualCalc.jsx';
import EcartsCalc from './calc/EcartsCalc.jsx';

const TABS = [
  { id: 'simplexe', label: 'Simplexe', short: 'Simplexe', icon: Sigma, hint: 'Tableaux du simplexe (Grand M)' },
  { id: 'dual', label: 'Dualité', short: 'Dual', icon: Scale, hint: 'Construction et lecture du dual' },
  { id: 'ecarts', label: 'Écarts complémentaires', short: 'Écarts', icon: ArrowLeftRight, hint: 'Vérification primal / dual' },
];

export default function CalculatorsPanel({ tab, setTab, request, onConsumed, onDispatch }) {
  const active = ['simplexe', 'dual', 'ecarts'].includes(tab) ? tab : 'simplexe';
  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="desk-subbar" role="tablist" aria-label="Calculateurs mathématiques">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active === t.id}
              className={`desk-pill ${active === t.id ? 'is-active' : ''}`}
              onClick={() => setTab(t.id)}
              title={t.hint}
            >
              <Icon size={13} />
              <span className="hidden sm:inline">{t.label}</span>
              <span className="sm:hidden">{t.short}</span>
            </button>
          );
        })}
      </div>
      <div className="flex-1 min-h-0 overflow-hidden">
        {active === 'simplexe' && (
          <SimplexCalc
            request={request?.target === 'calc' && request?.tab === 'simplexe' ? request : null}
            onConsumed={onConsumed}
          />
        )}
        {active === 'dual' && (
          <DualCalc
            request={request?.target === 'calc' && request?.tab === 'dual' ? request : null}
            onConsumed={onConsumed}
            onDispatch={onDispatch}
          />
        )}
        {active === 'ecarts' && (
          <EcartsCalc
            request={request?.target === 'calc' && request?.tab === 'ecarts' ? request : null}
            onConsumed={onConsumed}
          />
        )}
      </div>
    </div>
  );
}
