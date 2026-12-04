# Development

## Setup

Node.js 22.12 or newer is required (see `.nvmrc`). With an older Node, `npm ci` skips Vite's native
binary (rolldown) and the tests do not start.

```bash
npm install
npm run dev        # development server with hot reload
npm test           # all tests (Vitest)
npm run typecheck  # TypeScript only
npm run build      # typecheck + static build in dist/
npm run preview    # serve the build locally
```

## Tests

- `src/core/generators/generators.test.ts`: Kanata and AutoHotkey output, per target OS.
- `src/data/keyboards/profiles.test.ts`: consistency of every keyboard profile and of the geometry templates.
- `src/state/configReducer.test.ts`: validation, import and export of configurations.
- `scripts/kanata-samples.test.ts`: builds Kanata files covering every exportable action (for each OS) and
  every key of every profile. It lives outside `src/` so it can use Node APIs. With `KANATA_SAMPLES_DIR` set,
  it writes the files to that folder.

## Continuous integration and deployment

`.github/workflows/deploy.yml` runs on every push to `main` (and manually):

1. `npm ci` and `npm test`.
2. Downloads the latest Linux release of Kanata, writes the sample files and runs
   `kanata --check --cfg <file>` on each one. A syntax that Kanata rejects fails the build before anything is
   deployed.
3. `npm run build`, then deployment of `dist/` to GitHub Pages.

The repository's *Settings › Pages › Source* must be set to **GitHub Actions**. With "Deploy from a branch",
GitHub publishes the raw sources instead of the build and the app shows a blank page.

## Commit messages

English, one short line, prefixed with `[ADD]`, `[EDIT]`, `[DEL]` or `[FIX]`, for example
`[ADD] Logitech G213 profile`.
