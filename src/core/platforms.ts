import type { TargetOs } from '../types/actions';
import type { Text } from '../i18n/lang';

/** File formats the app can export. */
export type ExportFormat = 'kanata' | 'ahk';

export const TARGET_OSES: TargetOs[] = ['windows', 'macos', 'linux'];

export const OS_LABELS: Record<TargetOs, string> = {
  windows: 'Windows',
  macos: 'macOS',
  linux: 'Linux',
};

export function isTargetOs(value: unknown): value is TargetOs {
  return TARGET_OSES.includes(value as TargetOs);
}

export interface DownloadLink {
  label: Text;
  url: string;
}

/** The program that reads an exported file on a given OS. */
export interface ExportTool {
  name: string;
  homepage: string;
  /** Direct downloads; GitHub `releases/latest/download/…` links always redirect to the newest version. */
  downloads: DownloadLink[];
  /** Extra component that must be installed first (e.g. a driver). */
  requires?: DownloadLink & { why: Text };
}

const KANATA_HOME = 'https://github.com/jtroo/kanata';
const kanataZip = (asset: string) => `${KANATA_HOME}/releases/latest/download/${asset}`;

/**
 * Kanata on macOS needs Karabiner's virtual keyboard driver, in the exact
 * version listed in the Kanata release notes (v6.2.0 for Kanata 1.12).
 */
const KARABINER_DRIVER: ExportTool['requires'] = {
  label: { en: 'Karabiner VirtualHIDDevice driver v6.2.0', fr: 'Pilote Karabiner VirtualHIDDevice v6.2.0' },
  url: 'https://github.com/pqrs-org/Karabiner-DriverKit-VirtualHIDDevice/releases/tag/v6.2.0',
  why: { en: 'Kanata needs it to emulate the keyboard on macOS.', fr: 'Kanata en a besoin pour simuler le clavier sous macOS.' },
};

/** `null`: the format cannot be used on that OS. */
export const EXPORT_TOOLS: Record<ExportFormat, Record<TargetOs, ExportTool | null>> = {
  kanata: {
    windows: {
      name: 'Kanata',
      homepage: KANATA_HOME,
      downloads: [
        { label: 'Windows x64', url: kanataZip('windows-binaries-x64.zip') },
        { label: 'Windows ARM', url: kanataZip('windows-binaries-arm64.zip') },
      ],
    },
    macos: {
      name: 'Kanata',
      homepage: KANATA_HOME,
      downloads: [
        { label: 'Mac Apple Silicon', url: kanataZip('macos-binaries-arm64.zip') },
        { label: 'Mac Intel', url: kanataZip('macos-binaries-x64.zip') },
      ],
      requires: KARABINER_DRIVER,
    },
    linux: {
      name: 'Kanata',
      homepage: KANATA_HOME,
      downloads: [{ label: 'Linux x64', url: kanataZip('linux-binaries-x64.zip') }],
    },
  },
  ahk: {
    windows: {
      name: 'AutoHotkey v2',
      homepage: 'https://www.autohotkey.com/',
      downloads: [{ label: { en: 'Windows installer', fr: 'Installateur Windows' }, url: 'https://www.autohotkey.com/download/ahk-v2.exe' }],
    },
    macos: null,
    linux: null,
  },
};
