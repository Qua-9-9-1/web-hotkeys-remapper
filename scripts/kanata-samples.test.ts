/**
 * Generates Kanata files covering every exportable action (for each target OS)
 * and every key of every keyboard profile.
 *
 * With KANATA_SAMPLES_DIR set, the files are written there so CI can validate
 * them with the real binary: `kanata --check --cfg <file>`.
 * Lives outside `src/` so it may use Node APIs without adding @types/node.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ACTIONS } from '../src/data/actions';
import { getProfile, KEYBOARDS } from '../src/data/keyboards';
import { generateKanata } from '../src/core/generators/kanata';
import { TARGET_OSES } from '../src/core/platforms';
import { initialConfig } from '../src/state/configReducer';
import type { RemapConfig } from '../src/types/config';

const outDir = process.env.KANATA_SAMPLES_DIR;
const samples = new Map<string, string>();

describe('Kanata samples', () => {
  const fullsize = getProfile('logitech-k120-fr');
  const freeKeys = fullsize.keys.filter((k) => !k.hardwareOnly && k.id !== 'CapsLock').map((k) => k.id);
  const exportable = ACTIONS.filter((a) => !a.nativeOnly);

  it.each(TARGET_OSES)('maps every action on %s', (os) => {
    expect(exportable.length).toBeLessThanOrEqual(freeKeys.length);
    const fn = Object.fromEntries(exportable.map((a, i) => [freeKeys[i], a.id]));
    const config: RemapConfig = { ...initialConfig(os), fnTrigger: 'CapsLock', layers: { base: { KeyQ: 'key.home' }, fn } };
    const out = generateKanata(config, fullsize);
    expect(out).toContain('(deflayer fn');
    samples.set(`actions-${os}.kbd`, out);
  });

  it.each(KEYBOARDS.map((k) => [k.id, k] as const))('maps every key of %s', (id, profile) => {
    const base = Object.fromEntries(
      profile.keys.filter((k) => !k.hardwareOnly && k.id !== 'CapsLock').map((k) => [k.id, 'key.disable']),
    );
    const out = generateKanata({ ...initialConfig('windows'), profileId: id, fnTrigger: 'CapsLock', layers: { base, fn: {} } }, profile);
    expect(out).toContain('(defsrc');
    samples.set(`keys-${id}.kbd`, out);
  });

  it.runIf(outDir)('writes the samples for kanata --check', () => {
    mkdirSync(outDir!, { recursive: true });
    for (const [name, content] of samples) writeFileSync(join(outDir!, name), content);
    expect(samples.size).toBe(TARGET_OSES.length + KEYBOARDS.length);
  });
});
