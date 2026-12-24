<div align="center">

<img src="docs/media/icon.png" alt="Y·REC icon" width="112" height="112" />

# Y·REC

**Record a screen or a window in five calm steps, then review the take before it touches your disk.**

A desktop screen recorder for Windows, macOS and Linux with microphone and system audio, webcam picture-in-picture, a cursor highlight and keystroke overlay, and global shortcuts. Everything stays on your computer.

<p>
  <img alt="Electron 45" src="https://img.shields.io/badge/Electron-45-111111?style=flat-square" />
  <img alt="React 18 and TypeScript" src="https://img.shields.io/badge/React_18-TypeScript-111111?style=flat-square" />
  <img alt="electron-vite and electron-builder 26" src="https://img.shields.io/badge/build-electron--vite_·_electron--builder_26-111111?style=flat-square" />
  <img alt="Windows, macOS and Linux" src="https://img.shields.io/badge/platforms-Windows_·_macOS_·_Linux-111111?style=flat-square" />
  <img alt="Dark and light" src="https://img.shields.io/badge/dark_%26_light-themes-111111?style=flat-square" />
  <img alt="MIT license" src="https://img.shields.io/badge/license-MIT-1d1d1f?style=flat-square" />
</p>

<p>
  <a href="https://y-rec.benzriouil.com"><b>Website</b></a> ·
  <a href="#highlights">Highlights</a> ·
  <a href="#features">Features</a> ·
  <a href="#see-it-in-action">See it in action</a> ·
  <a href="#download">Download</a> ·
  <a href="#platform-notes">Platform notes</a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#building--releasing">Building &amp; releasing</a> ·
  <a href="#roadmap">Roadmap</a>
</p>

<br />

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/hero-dark.png" />
  <source media="(prefers-color-scheme: light)" srcset="docs/media/hero-light.png" />
  <img src="docs/media/hero-dark.png" alt="Y·REC's home screen: the headline Record your screen, a New recording button with its global shortcut, and a list of recent takes with thumbnails, length, size and codec" width="100%" />
</picture>

</div>

<br />

Y·REC is an Electron app that records a whole screen or a single window to a `.webm` file. Every take follows the same short path: pick a source, set up audio, format and overlays, check the summary, record, then play it back and decide whether to save it. There is no account, no upload and no cloud: recordings are written only where you tell Y·REC to write them. The interface is black, white and grey, follows the YBZ Design System, and comes in a dark and a light theme.

<br />

## Highlights

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>One step at a time</h3>
      Source, Set up, Ready, Record, Review. A single centred column under a quiet top bar shows where you are, and you can jump back to any finished step.
    </td>
    <td width="50%" valign="top">
      <h3>Your voice and your computer's sound</h3>
      Record the microphone, system audio, or both mixed into one track. System audio works on Windows and on macOS 13 and later.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h3>Overlays drawn into the video</h3>
      A cursor highlight, the keys you press, and your webcam in any corner, composited on a canvas so they are part of the file, not a separate layer.
    </td>
    <td valign="top">
      <h3>Review before you save</h3>
      Play the take back, see its length, format, audio and size, then save it, download a copy, record again or throw it away.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h3>Control it from anywhere</h3>
      Global shortcuts and a tray or menu-bar menu start, stop, pause and discard a take while the window is hidden or minimised.
    </td>
    <td valign="top">
      <h3>A recording never dies for a side issue</h3>
      If system audio, the microphone or the webcam can't be opened, Y·REC keeps recording the video and tells you what it left out.
    </td>
  </tr>
</table>

<br />

## Features

### Recording

- **Source picker** with live thumbnails of every screen and window, an All / Screens / Windows filter, search by name and a refresh button. Double-click a source to go straight to set-up.
- **Audio:** microphone and system audio, each switched on or off per take. When both are on they are mixed into one track (MediaRecorder records a single audio track).
- **Format:** VP9 (best compression), VP8 (widest support) or H.264 (fastest encode) in a `.webm` container. If the chosen encoder isn't available, Y·REC falls back to the next one that is.
- **Resolution:** 720p, 1080p or 1440p.
- **Quality presets:** Standard (4 Mbps, 30 fps), High (6 Mbps, 60 fps) or Lossless (20 Mbps, 60 fps).
- **Countdown:** off, 3 or 5 seconds, with a cancel button and <kbd>Esc</kbd>.
- **Pause and resume** mid-take; the timer only counts recorded time.
- **Track loss handling:** if the window you're recording closes, Y·REC stops cleanly and keeps what it captured.

### Overlays

Overlays are drawn into the recording by a canvas compositor (`utils/compose.ts`), so they cost some CPU and are only active when switched on.

- **Cursor highlight:** a ring follows the mouse on the recorded display (position polled at about 30 Hz) and flashes on click.
- **Keystrokes:** pressed keys, including modifiers, appear as chips along the bottom of the video and fade after 1.6 seconds.
- **Webcam picture-in-picture** in the top-left, top-right, bottom-left or bottom-right corner, with rounded corners.

Click flashes and keystrokes are picked up while the Y·REC window has focus; the app has no system-wide input hook.

### Review and recordings

- **Review screen** with a player and the take's length, source, format, audio and size.
- **Save** through the system save dialog, or **auto-save** straight into your save folder with no dialog.
- **Download** a copy, **Record again** with the same set-up, or **Throw away** (with confirmation).
- **Recent recordings** on the home screen, up to 24, each with a thumbnail, date, length, size and codec. Open a take in your default player, show it in its folder, copy its path, or remove it from the list (optionally deleting the file). Takes whose file has gone are cleaned out of the list when you try to open them.

### Settings

Saved automatically and kept across restarts.

- **Theme:** dark or light.
- **Save folder:** your Movies folder on macOS, Videos on Windows and Linux, or any folder you choose.
- **File name template** with the tokens `{date}`, `{time}`, `{counter}`, `{year}`, `{month}`, `{day}`, `{hour}`, `{minute}` and `{second}` (default `y-rec-{date}-{time}`).
- **Auto-save** and **Hide while recording** (minimise the window during a take, bring it back when you stop).
- **Recording defaults** for every option on the Set up step.
- **Global shortcuts:** click one and press the new keys to rebind it; <kbd>Esc</kbd> cancels.
- **Reset to defaults**, which leaves your recordings alone.

### Shortcuts

Global shortcuts work anywhere, even when Y·REC is hidden. The defaults differ per platform so they don't collide with common system and app shortcuts:

| Action | Windows | macOS | Linux |
| --- | --- | --- | --- |
| Start or stop | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>R</kbd> | <kbd>⌘</kbd>+<kbd>⌥</kbd>+<kbd>⇧</kbd>+<kbd>R</kbd> | <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>R</kbd> |
| Stop | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>S</kbd> | <kbd>⌘</kbd>+<kbd>⌥</kbd>+<kbd>⇧</kbd>+<kbd>S</kbd> | <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>S</kbd> |
| Pause or resume | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd> | <kbd>⌘</kbd>+<kbd>⌥</kbd>+<kbd>⇧</kbd>+<kbd>P</kbd> | <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>P</kbd> |
| Discard the take | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>X</kbd> | <kbd>⌘</kbd>+<kbd>⌥</kbd>+<kbd>⇧</kbd>+<kbd>X</kbd> | <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>X</kbd> |

Inside the app: <kbd>R</kbd> starts recording on the Ready step, <kbd>S</kbd> stops, <kbd>P</kbd> pauses or resumes, <kbd>Esc</kbd> goes back or closes a dialog, <kbd>Enter</kbd> confirms a dialog, and <kbd>?</kbd> opens the list of shortcuts.

### Around the app

- **Tray and menu-bar menu:** start or stop, pause or resume, discard the current take, show the window, quit. While recording, the tooltip (and on macOS the menu-bar title) reads REC or PAUSED. On Windows and Linux a click on the tray icon shows or hides the window.
- **First-run setup** in three short steps: permissions (on macOS, with the status of Screen Recording, Microphone and Camera and buttons to open System Settings or relaunch), how a take works, and the shortcuts.
- **Sounds:** short tones when a recording starts, when it stops and on errors, generated with the Web Audio API.
- **Security:** a Content-Security-Policy, `contextIsolation` on and `nodeIntegration` off; the renderer only talks to the system through a typed preload bridge (`window.yrec`).

<br />

## See it in action

<div align="center">
  <img src="docs/media/demo.gif" alt="A 25-second walkthrough in the dark theme: New recording, picking a screen, turning on the microphone and system audio, the Ready summary, the countdown, recording with pause and resume, then the Review screen playing the take back" width="100%" />
  <br />
  <sub>Home, source, set up, ready, countdown, recording and review in 25 seconds. <a href="docs/media/demo.mp4">Watch it as MP4</a>.</sub>
</div>

<br />

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/media/source-dark.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/media/source-light.png" />
        <img src="docs/media/source-dark.png" alt="Step 1, What do you want to record: a filter for All, Screens and Windows, a search field, and a grid of six screen and window thumbnails with the first one selected" width="100%" />
      </picture>
      <br /><b>Source.</b> Every screen and window, with search.
    </td>
    <td width="50%" align="center" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/media/setup-dark.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/media/setup-light.png" />
        <img src="docs/media/setup-dark.png" alt="Step 2, Set up the take: Microphone and System audio switched on, then Format VP9, Resolution 1080p and Quality High" width="100%" />
      </picture>
      <br /><b>Set up.</b> Audio, format, resolution, quality and overlays.
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/media/ready-dark.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/media/ready-light.png" />
        <img src="docs/media/ready-dark.png" alt="Step 3, Ready when you are: the chosen screen and a summary of audio, format, resolution, quality, countdown and overlays above a wide Start recording button" width="100%" />
      </picture>
      <br /><b>Ready.</b> One last look, then <kbd>R</kbd>.
    </td>
    <td width="50%" align="center" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/media/countdown-dark.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/media/countdown-light.png" />
        <img src="docs/media/countdown-dark.png" alt="The countdown: Recording starts in, a large 2, three progress ticks and a Cancel button" width="100%" />
      </picture>
      <br /><b>Countdown.</b> Off, 3 or 5 seconds.
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/media/recording-dark.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/media/recording-light.png" />
        <img src="docs/media/recording-dark.png" alt="Recording: a large running timer, the source, audio and codec, a live preview of the captured desktop, and Discard, Pause and Stop buttons" width="100%" />
      </picture>
      <br /><b>Recording.</b> Live preview, pause and stop.
    </td>
    <td width="50%" align="center" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/media/review-dark.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/media/review-light.png" />
        <img src="docs/media/review-dark.png" alt="Step 5, Review the take: a video player with the recording, then length, source, format, audio and size, and Throw away, Download, Record again and Save buttons" width="100%" />
      </picture>
      <br /><b>Review.</b> Play it back, then save it.
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/media/settings-dark.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/media/settings-light.png" />
        <img src="docs/media/settings-dark.png" alt="Settings: theme, save folder, file name template with its tokens, Auto-save and Hide while recording" width="100%" />
      </picture>
      <br /><b>Settings.</b> Saved as you change them.
    </td>
    <td width="50%" align="center" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/media/onboarding-dark.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/media/onboarding-light.png" />
        <img src="docs/media/onboarding-dark.png" alt="First-run setup on macOS, Allow screen recording: the status of Screen recording, Microphone and Camera permissions, with Check again and Continue buttons" width="100%" />
      </picture>
      <br /><b>First run.</b> Permissions, explained once.
    </td>
  </tr>
</table>

<sub>Screenshots and the demo come from the real app. The desktop shown inside the source thumbnails and the recording is a neutral mock screen.</sub>

<br />

## Download

Installers for every platform are attached to each [GitHub release](https://github.com/YassineBenZriouil/Y-Screen-Recorder/releases/latest). Pick the one for your system (`<version>` is the release number, for example `2.0.3`), or get it from the **[website](https://y-rec.benzriouil.com)**:

| Platform | File |
| --- | --- |
| Windows (installer) | `Y-REC-<version>-x64-Setup.exe` |
| Windows (portable, no install) | `Y-REC-<version>-x64-Portable.exe` |
| macOS, Apple silicon | `Y-REC-<version>-arm64-mac.dmg` (or `.zip`) |
| macOS, Intel | `Y-REC-<version>-x64-mac.dmg` (or `.zip`) |
| Linux, any distribution | `Y-REC-<version>-x86_64-linux.AppImage` |
| Linux, Debian and Ubuntu | `Y-REC-<version>-amd64-linux.deb` |
| Linux, Fedora and openSUSE | `Y-REC-<version>-x86_64-linux.rpm` |

The builds are not signed with a paid certificate, so Windows and macOS ask you to confirm the first launch. See below.

<br />

## Platform notes

### macOS

Y·REC is ad-hoc signed but **not notarized** by Apple, so the first launch needs your approval:

1. Open the `.dmg` and drag **Y-REC** into **Applications**.
2. In Applications, **right-click Y-REC → Open**, then **Open** again in the dialog.
3. If macOS only offers **Done** or **Move to Trash** (macOS 15 and later), open **System Settings → Privacy & Security**, scroll down to the message about Y-REC and click **Open Anyway**, then confirm.

Y·REC also needs the **Screen & System Audio Recording** permission (called Screen Recording on older macOS):

1. Start a recording, or use **Open Settings** on the first-run setup. macOS opens **System Settings → Privacy & Security → Screen & System Audio Recording**.
2. Turn on **Y-REC**.
3. Come back and click **Relaunch Y·REC**. macOS only applies the permission after the app restarts.

Microphone and Camera are asked for the first time you use them. Because the app is ad-hoc signed, macOS may ask for Screen Recording again after you install a new version; turn it off and on again, then relaunch.

System audio works on macOS 13 Ventura and later (through the CoreAudio tap on 14.2 and later). If the permission is missing, Y·REC records the video without system audio and tells you how to fix it.

### Windows

The first time you run the installer or the portable `.exe`, SmartScreen may show "Windows protected your PC". Click **More info → Run anyway**. Screen capture, microphone and system audio need no extra setup.

### Linux

- Make the AppImage executable (`chmod +x Y-REC-*.AppImage`) and run it, or install the `.deb` / `.rpm`.
- **System audio isn't available on Linux** (Electron doesn't support loopback capture there), so the System audio switch is disabled. The microphone works.
- **Wayland:** screen capture goes through the desktop portal and PipeWire, so your desktop shows its own picker and only the source you choose there is listed. Global shortcuts use the GlobalShortcuts portal where your desktop supports it. On X11 everything works as on the other platforms.
- The tray icon needs an AppIndicator / StatusNotifier host (on GNOME, the AppIndicator extension).

### Where things are stored

- Recordings go to your save folder (or wherever you choose in the save dialog).
- Settings and the list of recent takes live in `yrec-store.json` in the app's user-data folder (`~/Library/Application Support/Y-REC` on macOS, `%APPDATA%\Y-REC` on Windows, `~/.config/Y-REC` on Linux).

<br />

## Getting started

### Prerequisites

- **Node.js 22** (required by Electron 45) and npm.
- Git.

### Set up and run

```bash
git clone https://github.com/YassineBenZriouil/Y-Screen-Recorder.git
cd Y-Screen-Recorder
npm install
npm run dev
```

`npm run dev` starts electron-vite with hot reload for the renderer. On macOS the development build is a separate app as far as the system is concerned, so it needs its own Screen Recording permission.

### Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Run the app with hot reload |
| `npm start` | Preview the production build |
| `npm run build` | Compile main, preload and renderer into `out/` |
| `npm run typecheck` | Strict TypeScript check of the main/preload and renderer projects |
| `npm run dist` | Build and package for the current OS |
| `npm run dist:mac` / `dist:win` / `dist:linux` | Build and package for one platform |
| `npm run dist:all` | Build and package for all three |
| `npm run release` | Bump the patch version, tag it and push (CI builds the release) |

There is no linter or test runner yet; `npm run typecheck` and `npm run build` must both pass before a change goes in.

<br />

## Architecture

```
 Main process (src/main)                         Renderer (src/renderer, React 18)
 ───────────────────────                         ─────────────────────────────────
 index.ts   window, IPC, macOS menu,             App.tsx    step flow: onboarding → home →
            display-media handler,                          source → set up → ready →
            Chromium feature flags                          countdown → recording → review
 store.ts   settings + recents (JSON)    ◄─IPC─► hooks/useRecorder.ts  capture + MediaRecorder
 shortcuts.ts  global shortcuts            ▲     utils/compose.ts      canvas overlays
 tray.ts    tray / menu-bar menu           │     screens/, components/, styles/
 permissions.ts  macOS privacy panes       │
 platform.ts  system audio, Wayland        │
                                   src/preload/index.ts
                                   window.yrec bridge (contextIsolation)
```

**How a take is captured.** The renderer asks the main process for sources (`desktopCapturer`). When you start:

1. With system audio on, the renderer tells main which source it picked (`capture:prepare`) and calls `getDisplayMedia()`. Main's display-media handler grants exactly that source plus `loopback` audio (WASAPI on Windows, ScreenCaptureKit or the CoreAudio tap on macOS).
2. On Windows, if that fails, it tries the older desktop-audio path through `getUserMedia`.
3. Otherwise, or if both fail, it records video only through `getUserMedia` with the desktop source.

The microphone is added with `getUserMedia` and mixed with system audio through Web Audio. When an overlay is on, the stream goes through the canvas compositor first. `MediaRecorder` then records the result, choosing the first supported MIME type from the requested codec down to plain WebM. On stop, the blob goes to the Review screen; saving sends it to main, which writes the file and adds it to the recents list.

**Rules the code follows**

- Every feature works or degrades gracefully on all three platforms. A failed system-audio, microphone or webcam request never stops the video; it becomes a warning shown as a toast.
- The UI reads `appInfo().systemAudio` from main to decide whether to offer system audio.
- The design is the YBZ Design System only: black, white and greys, `#ff3b30` only for errors and destructive buttons, no accents, gradients or shadows, and a single centred step flow with no sidebar.

### Project structure

```
src/
  main/                  Electron main process
    index.ts             window, IPC handlers, display-media handler, app menu
    store.ts             settings and recents in yrec-store.json, per-platform shortcut defaults
    shortcuts.ts         global shortcut registration
    tray.ts              tray / menu-bar icon and menu
    permissions.ts       macOS permission status and System Settings links
    platform.ts          systemAudioSupported(), isWayland()
  preload/index.ts       the typed window.yrec bridge
  renderer/
    index.html           HTML shell with the Content-Security-Policy
    src/
      App.tsx            step flow controller
      state.ts           app state, toasts, theme, system-audio support
      screens/           Onboarding, Home, Source, Config, Ready, Countdown, Recording, Review, Settings
      components/        buttons, fields, segmented controls, dialogs, timecode, layout
      hooks/             useRecorder, useSources, useSettings, useRecents, shortcuts
      utils/             compose.ts (overlays), sounds.ts, platform.ts
      styles/            tokens.css (YBZ tokens + --yrec-* extensions), base.css, components.css
build/                   app icon, macOS entitlements, rpmbuild shim
public/                  window icon and tray template icons
docs/media/              README screenshots and demo
```

### Tech stack

- **[Electron 45](https://www.electronjs.org/)** with `desktopCapturer`, `MediaRecorder`, `getDisplayMedia` / `getUserMedia` and Canvas 2D.
- **[React 18](https://react.dev/)** and **[TypeScript](https://www.typescriptlang.org/)** in strict mode.
- **[electron-vite](https://electron-vite.org/)** (Vite 5) for development and builds.
- **[electron-builder 26](https://www.electron.build/)** for installers and GitHub releases.
- **YBZ Design System** for the look: Apple-HIG-derived, black and white, system font.

<br />

## Building &amp; releasing

### Local installers

```bash
npm run dist:mac      # .dmg and .zip for Apple silicon and Intel
npm run dist:win      # NSIS installer and portable .exe
npm run dist:linux    # AppImage, .deb and .rpm
```

Files land in `release/<version>/`. Their names come from the `artifactName` settings under `build` in `package.json` (`${productName}-${version}-${arch}-mac.${ext}`, `-Setup.exe`, `-Portable.exe`, `-linux.${ext}`). You can only build reliably for the platform you're on; building `.rpm` needs `rpmbuild` installed (the `build/rpmbuild-shim` folder helps on macOS).

macOS builds are ad-hoc signed (`identity: "-"`, no hardened runtime) with the entitlements in `build/entitlements.mac.plist` and usage descriptions for the microphone, camera and system audio.

### Releases with GitHub Actions

```bash
npm run release          # 2.0.3 → 2.0.4
npm run release:minor    # 2.0.3 → 2.1.0
npm run release:major    # 2.0.3 → 3.0.0
```

Each command bumps the version in `package.json`, commits it as `release x.y.z`, tags it `vx.y.z` and pushes the commit and the tag (the working tree must be clean). The tag starts [`.github/workflows/release.yml`](.github/workflows/release.yml), which builds on Windows, macOS and Ubuntu runners in parallel with Node 22 and uploads every installer to the GitHub release for that tag using the built-in `GITHUB_TOKEN`. The workflow can also be started by hand from the Actions tab.

<br />

## Roadmap

Ideas, roughly in order of usefulness:

- Notarized, signed macOS builds and a signed Windows installer, so no first-launch warnings.
- Recording a region of the screen, not only a whole screen or window.
- System-wide click and keystroke capture for the overlays, not only while Y·REC has focus.
- MP4 output and simple trimming on the Review screen.
- Automatic updates from GitHub releases.
- Tests for the recorder fallbacks and the compositor.

<br />

## License

MIT © Yassine Ben Zriouil.

<br />

## Author

Made by **Yassine Ben Zriouil**: [yassine.benzriouil.com](https://yassine.benzriouil.com) · [GitHub @YassineBenZriouil](https://github.com/YassineBenZriouil)

<br />

---

<div align="center">
  <sub>Made with care by <a href="https://yassine.benzriouil.com">YBZ</a>.</sub>
</div>
