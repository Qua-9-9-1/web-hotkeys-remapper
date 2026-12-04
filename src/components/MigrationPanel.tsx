import { useState } from 'react';
import { ArrowRight, Import } from 'lucide-react';
import type { RemapConfig } from '../types/config';
import type { KeyboardProfile, LayoutId } from '../types/keyboard';
import { KEYBOARDS } from '../data/keyboards';
import { getAction } from '../data/actions';
import { keyLegend } from '../core/layouts';
import { migrateShortcuts, type MigrationResult } from '../core/migration';
import { useI18n } from '../i18n/context';
import { Button, Card, selectClass } from './ui';

export function MigrationPanel({ profile, layout, config, onApply }: {
  profile: KeyboardProfile;
  layout: LayoutId;
  config: RemapConfig;
  onApply: (config: RemapConfig) => void;
}) {
  const { t, tx, lang } = useI18n();
  const sources = KEYBOARDS.filter((k) => k.id !== profile.id && k.nativeShortcuts.length > 0);
  const [sourceId, setSourceId] = useState(sources[0]?.id ?? '');
  // The result is kept (not the text) so the summary follows language changes.
  const [result, setResult] = useState<MigrationResult | null>(null);
  const source = sources.find((s) => s.id === sourceId) ?? sources[0];

  if (!source) {
    return null;
  }

  const summary = (r: MigrationResult) => {
    const m = t.migration;
    const parts = [m.added(r.added)];
    if (r.skippedNative) parts.push(m.skippedNative(r.skippedNative));
    if (r.skippedUnsupported) parts.push(m.skippedUnsupported(r.skippedUnsupported));
    if (r.skippedExisting) parts.push(m.skippedExisting(r.skippedExisting));
    if (r.enabledFnTrigger) parts.push(m.enabledFnTrigger);
    return parts.join(' · ') + '.';
  };

  const apply = () => {
    const r = migrateShortcuts(config, source, profile);
    onApply(r.config);
    setResult(r);
  };

  return (
    <Card title={t.migration.title} icon={<Import size={16} />}>
      <div className="space-y-3 text-sm">
        <select
          className={`${selectClass} w-full`}
          value={source.id}
          onChange={(e) => {
            setSourceId(e.target.value);
            setResult(null);
          }}
        >
          {sources.map((s) => (
            <option key={s.id} value={s.id}>
              {tx(s.name)}
            </option>
          ))}
        </select>
        <ul className="space-y-1 rounded-lg border border-slate-800 bg-slate-950/50 p-2 text-xs">
          {source.nativeShortcuts.map((s) => {
            const a = getAction(s.action);
            if (!a) return null;
            return (
              <li key={`${s.layer}-${s.key}`} className="flex items-center gap-2 text-slate-300">
                <span className="w-16 font-mono text-slate-500">
                  {s.layer === 'fn' ? 'Fn + ' : ''}
                  {keyLegend(s.key, layout, lang).main}
                </span>
                <ArrowRight size={12} className="text-slate-600" />
                <a.icon size={13} className="text-amber-300" />
                <span className={a.nativeOnly ? 'text-slate-500 line-through' : ''}>{tx(a.label)}</span>
                {a.nativeOnly && <span className="text-slate-500">{t.migration.hardware}</span>}
              </li>
            );
          })}
        </ul>
        <Button variant="primary" className="w-full" onClick={apply}>
          {t.migration.apply(tx(source.name), tx(profile.name))}
        </Button>
        {result && <p className="text-xs text-emerald-300">{summary(result)}</p>}
      </div>
    </Card>
  );
}
