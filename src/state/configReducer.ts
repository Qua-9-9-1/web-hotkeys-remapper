import type { TargetOs } from '../types/actions';
import type { LayerMapping, RemapConfig } from '../types/config';
import type { KeyId, LayerId, LayoutId } from '../types/keyboard';
import { DEFAULT_PROFILE_ID, KEYBOARDS } from '../data/keyboards';
import { getAction } from '../data/actions';
import { KEY_CODES } from '../core/keycodes';
import { LAYOUT_IDS } from '../core/layouts';
import { isTargetOs } from '../core/platforms';

export type ConfigAction =
  | { type: 'setProfile'; profileId: string }
  | { type: 'setTargetOs'; os: TargetOs }
  | { type: 'setLayout'; layout: LayoutId | 'auto' }
  | { type: 'assign'; layer: LayerId; key: KeyId; actionId: string }
  | { type: 'clear'; layer: LayerId; key: KeyId }
  | { type: 'clearLayer'; layer: LayerId }
  | { type: 'setFnTrigger'; key: KeyId | null }
  | { type: 'setFnTapPassthrough'; value: boolean }
  | { type: 'replace'; config: RemapConfig };

export function initialConfig(targetOs: TargetOs = 'windows'): RemapConfig {
  return {
    profileId: DEFAULT_PROFILE_ID,
    targetOs,
    layout: 'auto',
    fnTrigger: null,
    fnTapPassthrough: true,
    layers: { base: {}, fn: {} },
  };
}

const without = (map: Partial<Record<KeyId, string>>, key: KeyId) => {
  const next = { ...map };
  delete next[key];
  return next;
};

export function configReducer(state: RemapConfig, action: ConfigAction): RemapConfig {
  switch (action.type) {
    case 'setProfile':
      return { ...state, profileId: action.profileId };
    case 'setTargetOs':
      return { ...state, targetOs: action.os };
    case 'setLayout':
      return { ...state, layout: action.layout };
    case 'assign': {
      // The virtual Fn key is reserved: assigning a base action to it frees it.
      const freesTrigger = action.layer === 'base' && action.key === state.fnTrigger;
      return {
        ...state,
        fnTrigger: freesTrigger ? null : state.fnTrigger,
        layers: {
          ...state.layers,
          [action.layer]: { ...state.layers[action.layer], [action.key]: action.actionId },
        },
      };
    }
    case 'clear':
      return {
        ...state,
        layers: { ...state.layers, [action.layer]: without(state.layers[action.layer], action.key) },
      };
    case 'clearLayer':
      return { ...state, layers: { ...state.layers, [action.layer]: {} } };
    case 'setFnTrigger':
      return {
        ...state,
        fnTrigger: action.key,
        layers: action.key
          ? {
              base: without(state.layers.base, action.key),
              fn: without(state.layers.fn, action.key),
            }
          : state.layers,
      };
    case 'setFnTapPassthrough':
      return { ...state, fnTapPassthrough: action.value };
    case 'replace':
      return action.config;
  }
}

const STORAGE_KEY = 'keyboard-remapper:config:v1';

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Keeps only known keys mapped to known actions. */
function cleanLayer(raw: unknown): LayerMapping {
  if (!isRecord(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw).filter(([key, action]) => KEY_CODES[key] && typeof action === 'string' && getAction(action)),
  ) as LayerMapping;
}

/**
 * Turns untrusted data (localStorage, imported file) into a valid config:
 * unknown fields are dropped and invalid values fall back to defaults.
 */
export function sanitizeConfig(raw: unknown, fallbackOs: TargetOs): RemapConfig {
  const base = initialConfig(fallbackOs);
  if (!isRecord(raw)) return base;
  const layers = isRecord(raw.layers) ? raw.layers : {};
  const fnTrigger = typeof raw.fnTrigger === 'string' && KEY_CODES[raw.fnTrigger] ? raw.fnTrigger : null;
  return {
    profileId: KEYBOARDS.some((k) => k.id === raw.profileId) ? (raw.profileId as string) : base.profileId,
    targetOs: isTargetOs(raw.targetOs) ? raw.targetOs : base.targetOs,
    layout: raw.layout === 'auto' || LAYOUT_IDS.includes(raw.layout as LayoutId) ? (raw.layout as LayoutId | 'auto') : 'auto',
    fnTrigger,
    fnTapPassthrough: typeof raw.fnTapPassthrough === 'boolean' ? raw.fnTapPassthrough : base.fnTapPassthrough,
    layers: { base: cleanLayer(layers.base), fn: cleanLayer(layers.fn) },
  };
}

export function loadConfig(fallbackOs: TargetOs): RemapConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? sanitizeConfig(JSON.parse(raw), fallbackOs) : initialConfig(fallbackOs);
  } catch {
    return initialConfig(fallbackOs);
  }
}

// ── Export / import as a .json file ────────────────────────────────────
const FILE_MARKER = 'keyboard-remapper';

export function exportConfigFile(config: RemapConfig): string {
  return JSON.stringify({ app: FILE_MARKER, version: 1, config }, null, 2);
}

/** Why an imported file was rejected (translated by the UI). */
export class ConfigFileError extends Error {
  constructor(readonly reason: 'invalidJson' | 'notOurs') {
    super(reason);
  }
}

/** Parses an exported file. Throws a `ConfigFileError` when the file is not one of ours. */
export function importConfigFile(text: string, fallbackOs: TargetOs): RemapConfig {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new ConfigFileError('invalidJson');
  }
  if (!isRecord(data) || data.app !== FILE_MARKER || !isRecord(data.config)) {
    throw new ConfigFileError('notOurs');
  }
  return sanitizeConfig(data.config, fallbackOs);
}

export function saveConfig(config: RemapConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Storage unavailable (private mode...): the app keeps working in memory.
  }
}

export function hasSavedConfig(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}
