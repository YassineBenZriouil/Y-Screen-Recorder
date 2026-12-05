# CLAUDE.md

Guidance for Claude Code when working in this repository.

## What it is

Y·REC — a cross-platform (Windows, macOS, Linux) screen recorder. Electron 45 + electron-vite + React 18 + strict TypeScript, packaged with electron-builder 26. UI follows the **YBZ Design System** (`~/Documents/Pro/YBZ-Design-System`).

## Commands

- `npm run dev` — run with HMR (electron-vite)
- `npm start` — preview the production build
- `npm run typecheck` / `npm run build` — must both pass before committing
- `npm run dist:mac` / `dist:win` / `dist:linux` / `dist:all` — installers into `release/<version>/`
- `npm run release` — bump patch, tag, push; `.github/workflows/release.yml` builds all three platforms on tag `v*` (Node 22 required by Electron 45)
- No lint or tests (`npm run lint` is a no-op)

## Layout

- `src/main/` — main process
  - `index.ts` — window, IPC handlers (`sources:list`, `capture:prepare`, `recording:save`, `settings:*`, `recents:*`, `perm:*`, `app:info`, `app:relaunch`, `cursor:point`), `setDisplayMediaRequestHandler`, macOS menu, Chromium feature flags
  - `platform.ts` — `systemAudioSupported()`, `isWayland()`, platform helpers
  - `permissions.ts` — macOS media permission status / System Settings deep links
  - `tray.ts` — tray (template icon on macOS, `public/tray/`), `shortcuts.ts` — global shortcuts, `store.ts` — settings + recents JSON store
- `src/preload/index.ts` — the `window.yrec` bridge (contextIsolation on, no nodeIntegration)
- `src/renderer/src/` — React UI
  - `App.tsx` — step flow controller; `state.ts` — app state, toasts, theme, `useSystemAudioSupport()`
  - `screens/` — Onboarding, Home, Source, Config, Ready, Countdown, Recording, Review, Settings
  - `components/`, `styles/tokens.css` (copy of YBZ tokens + `--yrec-*` extensions), `components.css`, `base.css`
  - `hooks/useRecorder.ts` — capture + MediaRecorder; `utils/compose.ts` — canvas overlay compositor (cursor, keystrokes, webcam PiP)

## Rules

- **Design:** YBZ Design System only. Black/white/greys, `#ff3b30` only for errors and destructive buttons, no accents/gradients/shadows. Single centred step flow under a top bar — **no sidebar, no dashboard layout**.
- **Cross-platform parity:** every feature must work or degrade gracefully on all three OSes. Never let an audio/mic/webcam failure kill the video recording — fall back and surface `recorder.warning` as a toast.
- **System audio:** getDisplayMedia loopback on Windows and macOS 13+ (CoreAudio tap on 14.2+); not available on Linux. UI reads `appInfo().systemAudio`.
- **Default shortcuts differ per platform** (`store.ts`): Win Ctrl+Shift+R/S/P/X, macOS Cmd+Opt+Shift+…, Linux Ctrl+Alt+… — chosen to avoid OS collisions.
- **macOS signing** is ad-hoc (`identity: "-"`), not notarized: users approve the app once, and the Screen Recording permission is re-asked after each rebuild.
- Work on `master` directly; no branches.
