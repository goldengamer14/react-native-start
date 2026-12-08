# Development

## Requirements and dependencies

This repository uses npm and includes `package-lock.json`. The key runtime
versions in `package.json` are Expo `~58.0.26`, Expo Router `~58.0.32`, React
Native `0.88.1`, React `19.3.0`, and TypeScript `~6.0.3`. Styling uses NativeWind
`5.0.0-rc.0` and Tailwind CSS `4.1.12`.

Clerk authentication uses `@clerk/expo` and `expo-secure-store`; installed
versions are listed in the package manifest and lockfile. Use Node.js 20.9.0 or
newer for current Clerk tooling and SDKs.

## Setup and run

From the repository root:

```sh
npm install
npm run start
```

Set `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` in a local `.env` file before starting.
The `.env.example` file contains a placeholder. Configure the Clerk Dashboard
to allow email sign-up, password sign-in, and email verification codes. If the
instance requires additional profile fields, sign-up collects supported name,
username, phone, and terms acceptance fields after email verification, then
verifies the phone if required before activating the session. Only a
publishable key belongs in the client; never expose `CLERK_SECRET_KEY` through
an Expo public environment variable. SecureStore encrypts the cached session
token on device.

Available package scripts are:

| Command | Purpose |
| --- | --- |
| `npm run start` | Start Expo |
| `npm run start-clear` | Start Expo and clear its cache |
| `npm run android` | Start Expo for Android |
| `npm run ios` | Start Expo for iOS |
| `npm run web` | Start Expo for web |
| `npm run lint` | Invoke `expo lint` |
| `npm run reset-project` | Intended to run the project reset script |

The `reset-project` script currently points to `./scripts/reset-project.js`;
the tracked reset script is under `example/scripts/`, so the root target is not
present in the tracked project.

## Configuration

- [`app.json`](../app.json) configures Expo Router, font and splash plugins,
  Clerk and SecureStore plugins, portrait orientation, app icons, typed routes,
  and web output.
- [`src/app/_layout.tsx`](../src/app/_layout.tsx) prevents the splash screen
  from hiding automatically and dismisses it after custom fonts have loaded.
  If custom font loading fails, the error is logged and the app continues with
  system font fallbacks rather than remaining on the splash screen.
- [`tsconfig.json`](../tsconfig.json) enables strict TypeScript and the `@/*`
  root alias. Its include patterns cover TypeScript files throughout the
  repository. The separate `example/` tree is excluded from the app typecheck.
- [`metro.config.js`](../metro.config.js), [`postcss.config.mjs`](../postcss.config.mjs),
  and [`global.css`](../global.css) support NativeWind and Tailwind styling.
- Generated `.expo/`, `ios/`, and `android/` output is ignored by Git.

## Validation notes

There is no test script or test runner configured in `package.json`.
`eslint.config.js` and the Expo ESLint dependencies configure linting. If the
Expo lint wrapper reports a CLI compatibility error, run `npx eslint` on the
changed files and report the wrapper issue separately.

The TypeScript configuration excludes the separate ignored `example/` starter
tree, so `npx tsc --noEmit` checks this app.
