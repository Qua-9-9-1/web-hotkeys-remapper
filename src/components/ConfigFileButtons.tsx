import { useRef, useState } from 'react';
import { FileDown, FileUp } from 'lucide-react';
import type { TargetOs } from '../types/actions';
import type { RemapConfig } from '../types/config';
import { exportConfigFile, importConfigFile } from '../state/configReducer';
import { downloadText } from '../utils/download';
import { Button } from './ui';

/** Saves the configuration to a .json file and loads it back (backup, other computer). */
export function ConfigFileButtons({ config, onImport }: { config: RemapConfig; onImport: (config: RemapConfig) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const flash = (ok: boolean, text: string) => {
    setMessage({ ok, text });
    setTimeout(() => setMessage(null), 4000);
  };

  const load = async (file: File | undefined, fallbackOs: TargetOs) => {
    if (!file) return;
    try {
      onImport(importConfigFile(await file.text(), fallbackOs));
      flash(true, 'Configuration importée.');
    } catch (e) {
      flash(false, e instanceof Error ? e.message : 'Import impossible.');
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-1">
      {message && (
        <span role="status" className={`mr-2 text-xs ${message.ok ? 'text-emerald-300' : 'text-rose-300'}`}>
          {message.text}
        </span>
      )}
      <Button variant="ghost" onClick={() => downloadText('keyboard-remapper-config.json', exportConfigFile(config), 'application/json')}>
        <FileDown size={15} /> Exporter
      </Button>
      <Button variant="ghost" onClick={() => input.current?.click()}>
        <FileUp size={15} /> Importer
      </Button>
      <input
        ref={input}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(e) => {
          void load(e.target.files?.[0], config.targetOs);
          e.target.value = '';
        }}
      />
    </div>
  );
}
