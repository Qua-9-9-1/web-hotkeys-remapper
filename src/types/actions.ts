import type { LucideIcon } from 'lucide-react';
import type { Text } from '../i18n/lang';

export type TargetOs = 'windows' | 'macos' | 'linux';

export type ActionCategory = 'media' | 'productivity' | 'system' | 'keys';

/**
 * Kanata output for an action. Either a plain Kanata action string, valid on
 * every OS (`pp`, `home`...), or one string per OS (`null` = not available on
 * that OS). On macOS, Kanata's `M-` (Meta) modifier is the Command key.
 */
export type KanataOutput = string | Record<TargetOs, string | null>;

/** AutoHotkey v2 output (Windows only). */
export type AhkOutput =
  /** `Send "<keys>"` */
  | { kind: 'send'; keys: string }
  /** Plain AHK remap `key::target` (keeps modifiers working). */
  | { kind: 'remap'; target: string }
  /** Any single-line AHK v2 expression, e.g. `Run "calc.exe"`. */
  | { kind: 'code'; code: string };

export interface ActionDefinition {
  id: string;
  category: ActionCategory;
  label: Text;
  /** Very short label printed on the virtual key (keep under ~8 chars). */
  short: Text;
  icon: LucideIcon;
  /** Omitted when Kanata has no equivalent (the generator then warns). */
  kanata?: KanataOutput;
  /** Omitted when AutoHotkey has no equivalent (the generator then warns). */
  ahk?: AhkOutput;
  /**
   * Firmware-only feature (e.g. Fn Lock): shown on keyboards that have it,
   * never offered in the library nor exported.
   */
  nativeOnly?: boolean;
}
