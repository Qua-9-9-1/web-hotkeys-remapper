import { Info, MousePointerClick, Sparkles, Trash2, X } from 'lucide-react';
import type { RemapConfig } from '../types/config';
import type { KeyboardProfile, KeyId, LayerId, LayoutId } from '../types/keyboard';
import { getAction } from '../data/actions';
import { keyLegend } from '../core/layouts';
import { keyLabel } from '../core/keycodes';
import { useI18n } from '../i18n/context';
import { Badge, Button, Card } from './ui';

export function KeyInspector({ profile, layout, config, layer, selectedKey, onClear, onSetFnTrigger, onDeselect }: {
  profile: KeyboardProfile;
  layout: LayoutId;
  config: RemapConfig;
  layer: LayerId;
  selectedKey: KeyId | null;
  onClear: (key: KeyId) => void;
  onSetFnTrigger: (key: KeyId | null) => void;
  onDeselect: () => void;
}) {
  const { t, tx, lang } = useI18n();

  if (!selectedKey) {
    return (
      <Card title={t.inspector.title} icon={<MousePointerClick size={16} />}>
        <p className="text-sm text-slate-400">{t.inspector.help}</p>
      </Card>
    );
  }

  const key = profile.keys.find((k) => k.id === selectedKey);
  const legend = keyLegend(selectedKey, layout, lang);
  const custom = getAction(config.layers[layer][selectedKey]);
  const native = getAction(
    profile.nativeShortcuts.find((s) => s.layer === layer && s.key === selectedKey)?.action,
  );
  const isTrigger = config.fnTrigger === selectedKey;
  const knownLabel = keyLabel(selectedKey, lang);

  return (
    <Card
      title={
        <span className="flex items-center gap-2">
          {t.inspector.key}{' '}
          <kbd className="rounded border border-slate-600 bg-slate-800 px-1.5 font-mono text-xs">
            {legend.main || t.keyboard.space}
          </kbd>
          <span className="font-mono text-xs font-normal text-slate-500">{selectedKey}</span>
        </span>
      }
      actions={
        <Button variant="ghost" className="px-1.5" onClick={onDeselect} aria-label={t.inspector.deselect}>
          <X size={15} />
        </Button>
      }
    >
      <div className="space-y-3 text-sm">
        {key?.hardwareOnly ? (
          <p className="flex gap-2 text-amber-200">
            <Info size={16} className="mt-0.5 shrink-0" />
            {t.inspector.hardwareFn}
          </p>
        ) : (
          <>
            {isTrigger && (
              <p className="flex items-center gap-2 text-violet-200">
                <Sparkles size={16} /> {t.inspector.isTrigger}
              </p>
            )}
            {native && (
              <div className="flex items-center gap-2">
                <Badge tone="amber">{t.inspector.native}</Badge>
                <native.icon size={15} className="text-amber-300" />
                <span>{tx(native.label)}</span>
                <span className="text-xs text-slate-500">{t.inspector.viaHardwareFn}</span>
              </div>
            )}
            {custom ? (
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="cyan">{t.inspector.custom}</Badge>
                <custom.icon size={15} className="text-cyan-300" />
                <span>{tx(custom.label)}</span>
                <Button variant="danger" className="ml-auto" onClick={() => onClear(selectedKey)}>
                  <Trash2 size={14} /> {t.inspector.remove}
                </Button>
              </div>
            ) : (
              !isTrigger && <p className="text-slate-400">{t.inspector.noCustom(layer === 'fn')}</p>
            )}
            {layer === 'fn' && !config.fnTrigger && <p className="text-xs text-amber-300">{t.inspector.defineFn}</p>}
            <div className="border-t border-slate-800 pt-3">
              {isTrigger ? (
                <Button onClick={() => onSetFnTrigger(null)}>{t.inspector.stopFn}</Button>
              ) : (
                <Button onClick={() => onSetFnTrigger(selectedKey)}>
                  <Sparkles size={14} /> {t.inspector.useAsFn(knownLabel === selectedKey ? legend.main : knownLabel)}
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </Card>
  );
}
