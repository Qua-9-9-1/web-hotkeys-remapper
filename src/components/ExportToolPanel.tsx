import { ArrowRight, CircleHelp, Download, ExternalLink, TriangleAlert } from 'lucide-react';
import type { TargetOs } from '../types/actions';
import { EXPORT_TOOLS, OS_LABELS, type ExportFormat } from '../core/platforms';
import { useI18n } from '../i18n/context';
import { Button } from './ui';

const linkClass =
  'inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm text-slate-100 transition-colors hover:border-cyan-500/60 hover:bg-slate-700';

/** Tells which program reads the exported file on the target OS, with direct download links. */
export function ExportToolPanel({ format, os, onFormat, onHelp }: {
  format: ExportFormat;
  os: TargetOs;
  onFormat: (format: ExportFormat) => void;
  onHelp: () => void;
}) {
  const { t, tx } = useI18n();
  const tool = EXPORT_TOOLS[format][os];

  if (!tool) {
    return (
      <div className="mb-3 flex flex-wrap items-center gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
        <TriangleAlert size={16} className="shrink-0 text-amber-300" />
        <span>{t.tool.unsupported(OS_LABELS[os])}</span>
        <Button className="ml-auto" onClick={() => onFormat('kanata')}>
          {t.tool.useKanata} <ArrowRight size={15} />
        </Button>
      </div>
    );
  }

  return (
    <div className="mb-3 rounded-lg border border-slate-800 bg-slate-950/60 px-4 py-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="text-sm text-slate-300">
          {t.tool.openWith(OS_LABELS[os])}{' '}
          <a href={tool.homepage} target="_blank" rel="noreferrer" className="font-medium text-cyan-300 hover:underline">
            {tool.name}
          </a>
        </span>
        <div className="flex flex-wrap gap-2">
          {tool.downloads.map((d) => (
            <a key={d.url} href={d.url} target="_blank" rel="noreferrer" className={linkClass}>
              <Download size={14} /> {tx(d.label)}
            </a>
          ))}
        </div>
        <Button variant="ghost" className="ml-auto" onClick={onHelp}>
          <CircleHelp size={15} /> {t.tool.stepByStep}
        </Button>
      </div>
      {tool.requires && (
        <p className="mt-2 text-xs text-slate-400">
          {t.tool.installFirst}{' '}
          <a href={tool.requires.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-cyan-300 hover:underline">
            {tx(tool.requires.label)} <ExternalLink size={12} />
          </a>{' '}
          — {tx(tool.requires.why)}
        </p>
      )}
    </div>
  );
}
