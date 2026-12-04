# Keyboard Remapper

A visual, browser-only configurator to recreate your keyboard shortcuts on any keyboard. It generates
ready-to-use files for [Kanata](https://github.com/jtroo/kanata) (`.kbd`, Windows, macOS and Linux) and
[AutoHotkey v2](https://www.autohotkey.com/) (`.ahk`, Windows), and tells you which program to install,
with a direct download link.

**➡ Open the app: <https://qua-9-9-1.github.io/win-media-hotkeys-remapper/>** (interface in French)

Example: get back the `Fn + F10/F11/F12` keys (previous / play-pause / next) of a Dell KB216 on a
Logitech K120, which has no Fn key, by using `Caps Lock` as a virtual Fn key.

## How it works

1. **Pick your keyboard** from the list (about thirty Logitech, Dell, Corsair, Razer, Keychron, Apple…
   models, plus generic full-size, TKL and 75 % templates), or detect it over USB (Chrome / Edge).
   Its factory shortcuts are shown in amber.
2. **Assign actions**: click a key, then an action (media, tabs, lock, calculator…), or drag and drop.
   A rarely used key such as `Caps Lock` can become a virtual Fn key that opens a second layer.
   You can also copy the factory shortcuts of another keyboard in one click.
3. **Download the file** for your operating system and install the program shown right below it
   (Kanata or AutoHotkey), following the step-by-step guide.

Your configuration is saved in the browser and can be exported to a `.json` file, to back it up or to
use it on another computer. Nothing is sent to a server.

## Missing keyboard or wrong shortcut?

[Request a keyboard](https://github.com/Qua-9-9-1/win-media-hotkeys-remapper/issues/new?template=new-keyboard.yml)
or [report an error](https://github.com/Qua-9-9-1/win-media-hotkeys-remapper/issues/new?template=profile-error.yml).
The same links are available in the app, prefilled with your keyboard. A link to the manufacturer's manual
or a photo of the keyboard helps a lot.

## Development

Requires Node.js 22.12 or newer.

```bash
npm install
npm run dev      # development server
npm test         # tests
npm run build    # static build in dist/
```

Every push to `main` is tested, validated with the real Kanata binary and deployed to GitHub Pages.

## Documentation

- [Architecture](docs/architecture.md): how the code is organized, from keyboard profiles to generated files.
- [Keyboard profiles](docs/keyboard-profiles.md): how to add a keyboard, with the full profile format.
- [Development](docs/development.md): setup, tests, CI and deployment.

## License

[MIT](LICENSE).
