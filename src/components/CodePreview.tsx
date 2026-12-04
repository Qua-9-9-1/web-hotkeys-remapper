import { useMemo, useState } from 'react';
import { Check, CircleHelp, Code, Copy, Download } from 'lucide-react';
import type { TargetOs } from '../types/actions';
import type { RemapConfig } from '../types/config';
import type { KeyboardProfile } from '../types/keyboard';
import { generateKanata } from '../core/generators/kanata';
import { generateAhk } from '../core/generators/ahk';
import { downloadText } from '../utils/download';
import { OS_LABELS, TARGET_OSES, type ExportFormat } from '../core/platforms';
import { ExportToolPanel } from './ExportToolPanel';
import { useI18n } from '../i18n/context';
import { Button, Card } from './ui';

export type { ExportFormat };

export function CodePreview({ profile, config, onTargetOs, onHelp }: {
  profile: KeyboardProfile;
  config: RemapConfig;
  onTargetOs: (os: TargetOs) => void;
  onHelp: (format: ExportFormat) => void;
}) {
  const { t, lang } = useI18n();
  const [format, setFormat] = useState<ExportFormat>('kanata');
  const [copied, setCopied] = useState(false);

  const code = useMemo(
    () => (format === 'kanata' ? generateKanata(config, profile, lang) : generateAhk(config, profile, lang)),
    [format, config, profile, lang],
  );
  const filename = format === 'kanata' ? `kanata-${profile.id}.kbd` : `remap-${profile.id}.ahk`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard denied: the user can still select the text or download.
    }
  };

  const tab = (id: ExportFormat, label: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={format === id}
      onClick={() => setFormat(id)}
      className={`rounded-md px-3 py-1 font-mono text-xs transition-colors ${
        format === id ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
      }`}
    >
      {label}
    </button>
  );

  return (
    <Card
      title={t.code.title}
      icon={<Code size={16} />}
      actions={
        <Button variant="ghost" onClick={() => onHelp(format)}>
          <CircleHelp size={15} /> {t.code.howTo}
        </Button>
      }
    >
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <div role="tablist" className="inline-flex rounded-lg border border-slate-800 bg-slate-950 p-1">
          {tab('kanata', 'Kanata .kbd')}
          {tab('ahk', 'AutoHotkey v2 .ahk')}
        </div>
        <div className="inline-flex items-center gap-2 text-xs text-slate-400">
          {t.code.targetOs}
          {TARGET_OSES.map((os) => (
            <label key={os} className="inline-flex items-center gap-1 text-slate-300">
              <input
                type="radio"
                name="target-os"
                className="accent-cyan-400"
                checked={config.targetOs === os}
                onChange={() => onTargetOs(os)}
              />
              {OS_LABELS[os]}
            </label>
          ))}
        </div>
        <div className="ml-auto flex gap-2">
          <Button onClick={copy}>
            {copied ? <Check size={15} className="text-emerald-300" /> : <Copy size={15} />}
            {copied ? t.code.copied : t.code.copy}
          </Button>
          <Button variant="primary" onClick={() => downloadText(filename, code)}>
            <Download size={15} /> {t.code.download(filename.slice(filename.lastIndexOf('.')))}
          </Button>
        </div>
      </div>
      <ExportToolPanel format={format} os={config.targetOs} onFormat={setFormat} onHelp={() => onHelp(format)} />
      <pre className="max-h-96 overflow-auto rounded-lg border border-slate-800 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-300">
        <code>{code}</code>
      </pre>
    </Card>
  );
}
