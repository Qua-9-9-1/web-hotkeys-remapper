import type { ActionDefinition } from '../../types/actions';
import type { RemapConfig } from '../../types/config';
import type { KeyboardProfile, KeyId } from '../../types/keyboard';
import { keyInfo } from '../keycodes';
import { buildExportPlan, GENERATOR_NAME, type ResolvedMapping } from './shared';
import { MESSAGES } from '../../i18n/messages';
import { tr, type Lang } from '../../i18n/lang';

/** Escapes a string for an AHK v2 double-quoted literal. */
const ahkString = (s: string) => `"${s.replace(/`/g, '``').replace(/"/g, '`"')}"`;

export function ahkHotkey(key: KeyId, action: ActionDefinition, lang: Lang = 'en'): string {
  const k = keyInfo(key).ahk;
  const name = tr(action.label, lang);
  const label = `  ; ${name}`;
  if (!action.ahk || !k) {
    return `; ⚠ ${MESSAGES[lang].generator.noAhk(key, name)}`;
  }
  switch (action.ahk.kind) {
    case 'remap':
      return `${k}::${action.ahk.target}${label}`;
    case 'send':
      return `${k}::Send ${ahkString(action.ahk.keys)}${label}`;
    case 'code':
      return `${k}::${action.ahk.code}${label}`;
  }
}

const LOCK_KEYS: Record<string, string> = {
  CapsLock: 'SetCapsLockState',
  ScrollLock: 'SetScrollLockState',
  NumLock: 'SetNumLockState',
};

/** Hotkey that turns the trigger key into a "virtual Fn" modifier. */
function fnTriggerBlock(trigger: KeyId, tapPassthrough: boolean, lang: Lang): string[] {
  const t = MESSAGES[lang].generator;
  const k = keyInfo(trigger).ahk;
  if (!tapPassthrough) {
    return [`; ${t.triggerOnly(k)}`, `*${k}::return`];
  }
  const restore = LOCK_KEYS[k]
    ? `${LOCK_KEYS[k]} !GetKeyState(${ahkString(k)}, "T")`
    : `Send "{Blind}{${k}}"`;
  return [
    `; ${t.triggerTap(k)}`,
    `*${k}:: {`,
    `    KeyWait ${ahkString(k)}`,
    `    if (A_PriorKey = ${ahkString(k)})`,
    `        ${restore}`,
    '}',
  ];
}

export function generateAhk(config: RemapConfig, profile: KeyboardProfile, lang: Lang = 'en'): string {
  const t = MESSAGES[lang].generator;
  const plan = buildExportPlan(config, profile, lang);
  const lines: string[] = [
    `; ${t.ahkTitle} ${GENERATOR_NAME}`,
    `; ${t.keyboard}: ${tr(profile.name, lang)} (${profile.standard})`,
    `; ${t.scanCodes1}`,
    `; ${t.scanCodes2}`,
    '',
    '#Requires AutoHotkey v2.0',
    '#SingleInstance Force',
    'InstallKeybdHook',
    '',
  ];
  plan.warnings.forEach((w) => lines.push(`; ⚠ ${w}`));
  if (config.targetOs !== 'windows') {
    lines.push(`; ⚠ ${t.windowsOnly}`, '');
  }

  const section = (title: string, maps: ResolvedMapping[]) => {
    if (maps.length === 0) return;
    lines.push(`; ── ${title} ${'─'.repeat(Math.max(0, 60 - title.length))}`);
    maps.forEach((m) => lines.push(ahkHotkey(m.key, m.action, lang)));
    lines.push('');
  };

  section(t.mainLayer, plan.base);

  if (plan.fnTrigger) {
    const k = keyInfo(plan.fnTrigger).ahk;
    lines.push(`; ── ${t.virtualFn} ${'─'.repeat(Math.max(0, 60 - t.virtualFn.length))}`);
    lines.push(...fnTriggerBlock(plan.fnTrigger, config.fnTapPassthrough, lang), '');
    if (plan.fn.length > 0) {
      lines.push(`#HotIf GetKeyState(${ahkString(k)}, "P")`);
      section(t.fnLayer(k), plan.fn);
      lines.push('#HotIf', '');
    }
  }

  if (plan.base.length === 0 && plan.fn.length === 0 && !plan.fnTrigger) {
    lines.push(`; ${t.ahkEmpty}`, '');
  }
  return lines.join('\n');
}
