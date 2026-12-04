# Keyboard profiles

Each keyboard is a JSON file in `src/data/keyboards/<vendor>/<id>.json`. Files are loaded automatically:
adding a keyboard needs no code change.

- `<vendor>` is the manufacturer name in lower case without spaces (`logitech`, `steelseries`), or `generic`
  for the generic templates.
- `<id>` is the profile `id`. Tests check that every file is in the right folder and has the right name.

Do not rename an existing `id`: it is stored in users' browsers, and an unknown id falls back to the default
keyboard.

## Example

```json
{
  "id": "dell-kb216-fr",
  "name": "Dell KB216",
  "vendor": "Dell",
  "layout": "fr-azerty",
  "geometry": {
    "template": "fullsize",
    "standard": "ISO",
    "leftMods": ["ControlLeft", "FnLeft", "MetaLeft", "AltLeft"],
    "rightOfAltGr": "Fn",
    "omit": ["PrintScreen", "ScrollLock", "Pause"],
    "extraKeys": [
      { "id": "AudioVolumeMute", "x": 15.25, "y": 0, "w": 1 },
      { "id": "AudioVolumeDown", "x": 16.25, "y": 0, "w": 1 },
      { "id": "AudioVolumeUp", "x": 17.25, "y": 0, "w": 1 }
    ]
  },
  "hasFnKey": true,
  "hid": [{ "vendorId": "0x413c", "productId": "0x2113" }],
  "nativeShortcuts": [
    { "layer": "base", "key": "AudioVolumeMute", "action": "media.mute" },
    { "layer": "fn", "key": "F10", "action": "media.prev" }
  ],
  "sources": [{ "label": "Dell KB216 data sheet", "url": "https://…" }],
  "confidence": "high",
  "notes": { "en": "Shown under the native shortcuts in the app.", "fr": "Affiché sous les raccourcis natifs." }
}
```

## Fields

| Field | Description |
|---|---|
| `id`, `name`, `vendor` | Identifier, display name, manufacturer (used to group the list). Product names stay as is; a name that needs translating (generic templates) can be `{ "en": …, "fr": … }`. |
| `layout` | Legends of the most common variant: `fr-azerty`, `us-qwerty`, `uk-qwerty`, `be-azerty`, `ch-qwertz`, `de-qwertz`, `es-qwerty`, `it-qwerty`, `pt-qwerty`, `nordic-qwerty`. |
| `geometry` | Physical layout, see below. |
| `hasFnKey` | Whether the keyboard has a hardware Fn key. Must match the presence of a `Fn` key in the geometry. |
| `hid` | Optional USB vendor / product ids (hex strings), used by the WebHID detection. |
| `nativeShortcuts` | Factory shortcuts, see below. |
| `sources` | Where the shortcuts come from. Required as soon as there is a native shortcut. |
| `confidence` | `high` (official documentation), `medium` (official functions, estimated positions) or `low` (third-party sources). |
| `notes` | Text shown in the app, as `{ "en": …, "fr": … }`. Source `label`s can be translated the same way. |

## Geometry

Positions are in units (`1` = a standard key width). Most keyboards start from a template:

| Template | Keys |
|---|---|
| `fullsize` | 100 %: F row, navigation cluster, arrows, numpad. |
| `tkl` | Full-size without the numpad. |
| `75` | Compact: continuous F row and a right-hand navigation column. |
| `65` | No F row; arrows under a short right Shift and one navigation column. |
| `60` | Alphanumeric block only (arrows and F keys live on the Fn layer). |

`standard` is `ISO` (tall Enter, extra key next to left Shift) or `ANSI`.

Options:

- `leftMods` / `rightMods`: modifiers on each side of the space bar, e.g. `["AltRight", "Fn", "ControlRight"]`.
  `rightOfAltGr` (`"MetaRight"` or `"Fn"`) is a shorthand for the classic AltGr, *x*, Menu, Ctrl row.
- `omit`: template keys that do not exist on this model.
- `extraKeys`: keys placed by hand (`id`, `x`, `y`, `w`, optional `h` and `label`), for media keys, launchers…
- `offsetX` / `offsetY`: shift the whole template to make room for an extra column or row.

For an unusual layout, use `"template": "custom"` with a `keys` list placed by hand.

Key ids are the `KeyboardEvent.code` values listed in `src/core/keycodes.ts`. Vendor keys without a standard
code (Easy-Switch, G1-G6, backlight, game mode…) have their own ids there; they are drawn but never remappable.
If a keyboard needs a new vendor key, add it to `keycodes.ts` with empty Kanata and AutoHotkey names.

## Native shortcuts

- `layer: "fn"`: a Fn + key combination.
- `layer: "base"`: a dedicated key, or an F row that sends media functions by default.
- `action`: an action id from `src/data/actions.ts`. Firmware-only features (Fn Lock, backlight, game mode,
  Easy-Switch…) have `nativeOnly` actions.

Native shortcuts are displayed in amber and can be copied onto another keyboard with the "import shortcuts"
panel.

## Sources

Prefer, in order: the manufacturer's manual or quick start guide, its support pages, its data sheet. Third-party
copies of an official manual are fine when the original is unavailable. When positions are read from a photo
rather than documented, say so in `notes` and use `confidence: "medium"`.

## Checks

`npm test` validates every profile: unique and known key ids, no overlapping keys, shortcuts on existing keys
with known actions, sources present, and the `<vendor>/<id>.json` file location. In CI, every key of every
profile is also exported and validated with the real Kanata binary (see [Development](development.md)).
