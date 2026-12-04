import { Keyboard, Layers } from 'lucide-react';
import type { LayerId } from '../types/keyboard';
import { useI18n } from '../i18n/context';

export function LayerTabs({ layer, onChange, counts, fnHint }: {
  layer: LayerId;
  onChange: (layer: LayerId) => void;
  counts: Record<LayerId, number>;
  fnHint: string;
}) {
  const { t } = useI18n();
  const tabs: Array<{ id: LayerId; label: string; icon: typeof Keyboard }> = [
    { id: 'base', label: t.layers.base, icon: Keyboard },
    { id: 'fn', label: t.layers.fn, icon: Layers },
  ];
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div role="tablist" className="inline-flex rounded-lg border border-slate-800 bg-slate-900 p-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={layer === tab.id}
            onClick={() => onChange(tab.id)}
            className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm transition-colors ${
              layer === tab.id
                ? tab.id === 'fn'
                  ? 'bg-violet-500/20 text-violet-100'
                  : 'bg-slate-700 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <tab.icon size={15} />
            {tab.label}
            {counts[tab.id] > 0 && (
              <span className="rounded bg-cyan-500/20 px-1.5 text-xs text-cyan-300">{counts[tab.id]}</span>
            )}
          </button>
        ))}
      </div>
      <p className="text-xs text-slate-400">{fnHint}</p>
    </div>
  );
}

export function Legend() {
  const { t } = useI18n();
  const item = (cls: string, label: string) => (
    <span className="inline-flex items-center gap-1.5">
      <span className={`h-3 w-3 rounded-sm border ${cls}`} />
      {label}
    </span>
  );
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
      {item('border-cyan-400 bg-cyan-500/20', t.layers.legendCustom)}
      {item('border-amber-400 bg-amber-500/15', t.layers.legendNative)}
      {item('border-violet-400 bg-violet-500/30', t.layers.legendTrigger)}
      {item('border-dashed border-amber-500/60 bg-amber-500/10', t.layers.legendHardwareFn)}
    </div>
  );
}
