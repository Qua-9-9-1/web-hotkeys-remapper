# Architecture

Keyboard Remapper is a static React + TypeScript app built with Vite. Everything runs in the browser:
there is no backend, and the configuration lives in `localStorage`.

## Overview

```
keyboard profile (JSON) ──┐
                          ├──► configuration (RemapConfig) ──► generators ──► .kbd / .ahk file
action library ───────────┘            ▲
                                       └── UI (virtual keyboard, action library, Fn settings)
```

1. A **keyboard profile** describes the physical keys of a model and its factory shortcuts.
2. The user builds a **configuration**: which action each key triggers, on the base layer and on an optional
   Fn layer opened by a virtual Fn key.
3. The **generators** turn the configuration into a Kanata or AutoHotkey file for the chosen target OS.

## Source layout

```
src/
├── i18n/                          Interface languages (English default, French) and UI strings
├── types/                         Data model (keyboard, actions, configuration)
├── data/
│   ├── keyboards/<vendor>/*.json  Keyboard profiles, loaded automatically
│   ├── keyboards/index.ts         Profile loading and geometry resolution
│   └── actions.ts                 Action library and its Kanata / AutoHotkey outputs
├── core/
│   ├── keycodes.ts                Physical key → Kanata name / AutoHotkey scan code
│   ├── layouts.ts                 Key legends per regional layout (AZERTY, QWERTY, QWERTZ…)
│   ├── geometry.ts                Key positions built from templates (full-size, TKL, 75, 65, 60 %)
│   ├── detection.ts               OS, layout and WebHID keyboard detection
│   ├── platforms.ts               Target OSes, program to install and download links
│   ├── migration.ts               Copies the factory shortcuts of another keyboard
│   ├── issues.ts                  Prefilled GitHub issue links
│   └── generators/                .kbd and .ahk generators (pure functions, tested)
├── state/                         Configuration reducer, validation, persistence, JSON import/export
└── components/                    React UI
scripts/
└── kanata-samples.test.ts         Sample files validated by the real Kanata in CI
```

## Physical key identifiers

Keys are identified by their **physical position**, using the
[`KeyboardEvent.code`](https://developer.mozilla.org/docs/Web/API/UI_Events/Keyboard_event_code_values)
vocabulary (`KeyQ`, `CapsLock`, `IntlBackslash`, `MediaPlayPause`…). Remappers work on positions too, so
generated files do not depend on the OS layout: `KeyQ` is the key labelled A on an AZERTY keyboard.
Legends are only a display concern (`core/layouts.ts`).

`core/keycodes.ts` maps every identifier to its Kanata name and AutoHotkey key. AutoHotkey character keys use
scan codes (`SC010`) so the script works whatever the Windows layout is. A key with neither a Kanata nor an
AutoHotkey name (hardware Fn, Easy-Switch, macro keys…) is *hardware-only*: it is drawn but never remappable.

## Actions

Each entry of `data/actions.ts` defines a label, an icon, and its outputs:

- `kanata`: a Kanata action. Either one string valid everywhere (`pp`, `home`), or one value per target OS
  (`{ windows, macos, linux }`), where `null` means "not available on this OS". On macOS, Kanata's `M-`
  modifier is the Command key; the `primary()` helper builds Ctrl-based shortcuts on Windows/Linux and
  Command-based ones on macOS.
- `ahk`: a `Send`, a plain remap (`key::target`, which keeps modifiers working) or a line of AutoHotkey code.
- `nativeOnly`: firmware features (Fn Lock, backlight, Easy-Switch…) that are displayed on keyboards that
  have them but cannot be exported.

The type system requires a value for each OS, so adding an OS or an action cannot silently miss one.

## Configuration

`RemapConfig` (`types/config.ts`) holds the selected profile, the target OS, the legend layout, the virtual
Fn key, and two layers (`base`, `fn`) mapping key identifiers to action ids. It is saved in `localStorage`
under `keyboard-remapper:config:v1`.

Everything that comes from outside (saved state, imported file) goes through `sanitizeConfig`
(`state/configReducer.ts`): unknown keys, actions, profiles or values are dropped, so a stale or edited file
cannot break the app. Exported files are wrapped as `{ "app": "keyboard-remapper", "version": 1, "config": … }`.

## Generators

Both generators start from `buildExportPlan` (`core/generators/shared.ts`), which resolves the mappings,
skips hardware-only keys and collects warnings. Warnings are written as comments at the top of the file.

**Kanata** (`kanata.ts`)

- `defsrc` only lists the keys the user changed, with `process-unmapped-keys yes`, so every other key keeps
  its normal behaviour.
- The virtual Fn key is a `tap-hold` (200 ms): held, it opens the `fn` layer; tapped, it sends its original
  key (optional).
- Actions that launch programs use `(cmd …)`, which requires `danger-enable-cmd yes` and the `cmd_allowed`
  build of Kanata; the generator adds the setting and a comment only when needed.

**AutoHotkey v2** (`ahk.ts`)

- Each mapping becomes a hotkey on the key's scan code.
- The Fn layer is a `#HotIf GetKeyState(<fn key>, "P")` block; the Fn key itself is neutralized and can still
  send its original function when tapped alone.

## Target OSes and programs

`core/platforms.ts` lists the target OSes and, for each format and OS, the program that reads the file:
Kanata on Windows, macOS (with the Karabiner VirtualHIDDevice driver) and Linux, AutoHotkey on Windows only.
Kanata download links use GitHub's `releases/latest/download/<asset>` redirect, so they always point to the
newest release. The Karabiner driver version must match the one required by the current Kanata release.

## Languages

The interface is in English, or in French when the browser is set to French; the choice is saved in
`localStorage`. UI strings live in `i18n/messages.ts`, where TypeScript checks that the French catalog has
exactly the same keys as the English one. Data that is shown to users (action labels, key names, layout names,
profile notes, download labels) uses a `Text` value: a plain string when it is language-neutral, or
`{ en, fr }`. Components read the current language with `useI18n()`. Generated files follow the interface
language for their comments.

## Keyboard profiles

Profiles are JSON files, one per keyboard, grouped by vendor. Their geometry is described with templates
and options rather than key by key. See [Keyboard profiles](keyboard-profiles.md).
