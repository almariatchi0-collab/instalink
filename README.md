# InstaLink

An Arabic, RTL Instagram profile-link generator with a responsive interface.

## Run

```sh
npm install
npm run dev
```

## Build

```sh
npm run build
```

Deploy the contents of `dist/` to any static hosting service. No server, API key, or Instagram login is required. The production HTML includes the application JavaScript and CSS; images and self-hosted fonts are in the accompanying asset folders.

## Test

```sh
npx playwright install --with-deps chromium
npx playwright test
npx tsc --noEmit
```

## Main Files

- `src/App.tsx`: interface, link creation flow, copying, sharing, FAQ, and dialogs.
- `src/index.css`: typography, responsive layouts, and visual styles.
- `src/utils/instagram.ts`: input validation and safe URL normalization.
- `tests/`: validation tests and desktop/mobile browser tests.

Input is processed entirely in the browser and is not stored. The tool generates a profile URL; it does not verify that an account exists or access private content. InstaLink is independent of Instagram and Meta.