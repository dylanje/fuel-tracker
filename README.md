# Fuel tracker

Offline-first React Native / Expo app for tracking fuel fill-ups, mileage,
and maintenance across multiple vehicles.

## Getting started

This project was scaffolded without running `npm install` (no network access
in the environment that generated it), so the first step locally is:

```bash
npm install
npx expo start
```

Then press `i` for iOS simulator, `a` for Android emulator, or scan the QR
code with Expo Go on a physical device.

## Project structure

```
App.tsx                        entry point: providers + navigation
src/
  types/                       core TypeScript interfaces (Vehicle, FillUp, ...)
  db/
    schema.ts                  SQLite schema + migration runner + maintenance presets
    client.ts                  typed repository functions (createFillUp, listVehicles, ...)
  i18n/
    index.ts                   i18next setup, device locale detection
    locales/en.json            all user-facing strings
  context/
    VehicleContext.tsx         global selected-vehicle state, shared across tabs
  navigation/
    RootNavigator.tsx          stack: tabs + modal screens
    TabNavigator.tsx           bottom tabs: Dashboard, Fill-ups, Maintenance, Stats, Settings
  screens/                     the five main tab screens
  screens/modals/              Add fill-up, Add maintenance, Add/edit vehicle
  components/
    AddFillUpFab.tsx           floating action button, visible on every tab
```

## What's implemented vs. stubbed

**Implemented:**
- Full SQLite schema matching the agreed data model, including the
  per-vehicle maintenance interval override table
- Camera-permission branching logic in `AddFillUpScreen` (granted -> camera,
  denied/skipped -> manual form, both converge on one confirm form)
- Odometer projection and on-the-fly average-economy calculation
  (full-tank-to-full-tank only)
- i18n wiring with all strings pulled from `locales/en.json`

**Stubbed, marked with `TODO`:**
- On-device OCR after camera capture (pick a library — e.g. ML Kit text
  recognition via a community RN wrapper — and wire it into the `TODO` in
  `AddFillUpScreen`)
- CSV export (`expo-file-system` + `expo-sharing`)
- NHTSA vPIC bundled reference data (`ref_makes` / `ref_models`) — needs the
  one-time build script to fetch and flatten the API into a bundled JSON/db
  asset
- Location permission + nearby station suggestion (`expo-location`,
  foreground-only)
- Charts on the Stats screen (Chart.js in the web mockups; use
  `react-native-gifted-charts` or similar natively)
- Vehicle-level maintenance interval overrides UI (the table exists;
  the settings screen to edit it per vehicle doesn't yet)

## Notes

- Location permission is configured for "while in use" only — there's no
  background location entitlement anywhere in `app.json`, by design.
- Update the `ios.bundleIdentifier` / `android.package` in `app.json` before
  building for a device or store submission.
