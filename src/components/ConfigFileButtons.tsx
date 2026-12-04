import { useRef, useState } from 'react';
import { FileDown, FileUp } from 'lucide-react';
import type { TargetOs } from '../types/actions';
import type { RemapConfig } from '../types/config';
import { ConfigFileError, exportConfigFile, importConfigFile } from '../state/configReducer';
import { useI18n } from '../i18n/context';
import { downloadText } from '../utils/download';
import { Button } from './ui';

/** Saves the configuration to a .json file and loads it back (backup, other computer). */
export function ConfigFileButtons({ config, onImport }: { config: RemapConfig; onImport: (config: RemapConfig) => void }) {
  const { t } = useI18n();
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
      flash(true, t.configFile.imported);
    } catch (e) {
      flash(false, e instanceof ConfigFileError ? t.configFile[e.reason] : t.configFile.failed);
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
        <FileDown size={15} /> {t.configFile.export}
      </Button>
      <Button variant="ghost" onClick={() => input.current?.click()}>
        <FileUp size={15} /> {t.configFile.import}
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
