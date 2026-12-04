import { describe, expect, it } from 'vitest';
import { exportConfigFile, importConfigFile, initialConfig, sanitizeConfig } from './configReducer';
import type { RemapConfig } from '../types/config';

const sample: RemapConfig = {
  ...initialConfig('macos'),
  profileId: 'dell-kb216-fr',
  fnTrigger: 'CapsLock',
  layers: { base: { KeyQ: 'key.home' }, fn: { F10: 'media.prev' } },
};

describe('config files', () => {
  it('round-trips through export and import', () => {
    expect(importConfigFile(exportConfigFile(sample), 'windows')).toEqual(sample);
  });

  it('rejects files that are not ours', () => {
    expect(() => importConfigFile('not json', 'windows')).toThrow('JSON valide');
    expect(() => importConfigFile('{"foo": 1}', 'windows')).toThrow('Keyboard Remapper');
  });

  it('drops unknown keys, actions and values', () => {
    const config = sanitizeConfig(
      {
        profileId: 'nope',
        targetOs: 'amiga',
        layout: 'klingon',
        fnTrigger: 'NotAKey',
        fnTapPassthrough: 'yes',
        layers: { base: { KeyQ: 'key.home', Bogus: 'key.home', KeyW: 'no.such.action' }, fn: 42 },
      },
      'linux',
    );
    expect(config).toEqual({ ...initialConfig('linux'), layers: { base: { KeyQ: 'key.home' }, fn: {} } });
  });
});
