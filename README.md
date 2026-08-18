# mr.Checkers

Offline Android checkers game in Uzbek, created by Azizbek.

## Product information

- App: mr.Checkers
- Author: Azizbek
- Copyright: © 2026 Azizbek
- Version: 1.0.0
- Android package: `com.azizbek.mrcheckers`

## Features

Real 8×8 gameplay with mandatory captures, chain captures, promotion to damka, short-range king movement, local AI, two-player mode, pause/resume, local save, statistics, vibration, theme settings, tutorial, and an About page.

## Rules and AI

Red moves toward the top and black moves toward the bottom. A capture is mandatory. A king moves and captures diagonally in all four directions. Easy chooses a legal move, Medium evaluates material and promotion, and Hard uses a local minimax search with alpha-beta pruning. All persistence is device-local through AsyncStorage.

## Run

```bash
pnpm install
pnpm --filter @workspace/mr-checkers run dev
```

Use the Replit mobile preview or scan the QR code with Expo Go.

## Test

```bash
pnpm --filter @workspace/mr-checkers run typecheck
```

Manually verify new game, illegal moves, mandatory and chain captures, promotion, king moves, result screens, pause/resume, settings, and persistence on a small Android screen.

## Android build

The project uses a static `app.json` with the Android package configured for `com.azizbek.mrcheckers`. During development, install the live build on a phone through Expo Go. Replit's built-in Expo publishing flow currently targets iOS; Android APK/AAB output must be created in an Android-capable build environment from this project.

Keep release credentials outside the repository. Create a keystore locally or in a secure CI secret store, then configure signing values through environment variables or the build service; never commit a keystore, password, or private key.
