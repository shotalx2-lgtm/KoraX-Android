# Kora X Android — build the uploaded design

This repository's APK workflow is configured to build the original project supplied as `KoraX-package-fixed.zip`. It does **not** build the older Android app that used to be in this repository.

## Build the APK

1. Upload `KoraX-package-fixed.zip` to the repository root and commit it.
2. The GitHub Actions workflow **Build Kora X APK from the uploaded design** starts automatically.
3. Wait for the workflow to finish, then open its run and download the artifact named `Kora-X-original-design-debug-apk`.

The workflow installs Capacitor, runs the included tests and JavaScript checks, generates the Android project from `KoraX/capacitor-app`, and builds a debug APK.

## Current verification boundaries

- The uploaded UI is retained in `KoraX/capacitor-app/www/index.html`.
- The live adapter uses the KORAX Supabase web hub, retries failed requests, deduplicates news, validates remote image URLs, and caches the last successful response.
- The build workflow has not produced an APK until the ZIP is committed to this repository.
- A debug APK is not a Play Store release and still needs installation/testing on a real Android device.
- The currently connected web hub has limited league/source coverage; player profiles, full standings, push credentials, and the football AI screen are not included in this package.
