# Kora X Android — audited uploaded-design build

The APK workflow builds the audited project supplied as `KoraX-package-audited.zip`. It does **not** build the older Android/PWA app that remains in the repository under `android/` and `korax-app/`.

## Build the APK

1. Upload `KoraX-package-audited.zip` to the repository root and commit it.
2. GitHub Actions starts **Build Kora X APK from audited package** automatically.
3. Wait for the workflow to finish, open its run, and download the artifact named `Kora-X-audited-debug-apk`.

The workflow extracts the audited package, runs its 11 automated tests and JavaScript checks, generates the Android project from `KoraX/capacitor-app`, and builds a debug APK.

## What the audited package contains

- The uploaded Kora X design and Arabic-first interface.
- No login, accounts, fantasy mode, or mandatory onboarding.
- Primary KORAX API connection with the KORAX web hub as a news/match fallback.
- Retry and provider cooldown, local cache, deduplication, safe text and image URL handling.
- Match details, available events/statistics/lineups, standings, top scorers, remote entity search and profiles.
- Device-local favorites, followed entities, saved articles, and preferences.

## Verification boundaries

- Automated tests and JavaScript checks pass in the audited source package.
- The separate legacy Android/PWA tree is not used by this APK workflow.
- A debug APK is not a release-signed production APK.
- Real-device installation, live-source quality, and Android background notifications still require device-side verification. Background push is not configured in this package.
