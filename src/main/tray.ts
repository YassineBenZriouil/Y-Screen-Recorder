import { Tray, Menu, nativeImage, BrowserWindow, app } from "electron";
import type { NativeImage } from "electron";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { isMac, isWindows } from "./platform";

let tray: Tray | null = null;

type Phase = "idle" | "recording" | "paused";

interface Handlers {
  /** Returns the current main window (it may be re-created on macOS). */
  getWindow: () => BrowserWindow | null;
  /** Show (or re-create) the main window. */
  onShowWindow: () => void;
  onToggleRecord: () => void;
  onTogglePause: () => void;
  onDiscard: () => void;
}

let currentPhase: Phase = "idle";
let handlers: Handlers | null = null;

/**
 * Resolve a file under /public in both dev (out/main -> ../../public) and
 * packaged builds (app.asar/out/main -> app.asar/public, which electron-builder
 * unpacks to app.asar.unpacked/public because of `asarUnpack`).
 */
export function publicAsset(...parts: string[]): string {
  const p = join(__dirname, "../../public", ...parts);
  const unpacked = p.replace(/app\.asar([\\/])/, "app.asar.unpacked$1");
  if (unpacked !== p && existsSync(unpacked)) return unpacked;
  return p;
}

function buildIcon(): NativeImage {
  if (isMac) {
    // "...Template.png" (+ @2x) is picked up automatically and flagged as a
    // template image, so macOS tints it for light/dark menu bars.
    const img = nativeImage.createFromPath(publicAsset("tray", "trayTemplate.png"));
    if (!img.isEmpty()) {
      img.setTemplateImage(true);
      return img;
    }
  }

  const src = nativeImage.createFromPath(publicAsset("YR.png"));
  if (src.isEmpty()) return nativeImage.createEmpty();

  if (isWindows) {
    // 16px at 100% scaling, 32px at 200%: Windows picks the right one.
    const img = src.resize({ width: 16, height: 16, quality: "best" });
    img.addRepresentation({
      scaleFactor: 2,
      buffer: src.resize({ width: 32, height: 32, quality: "best" }).toPNG(),
    });
    return img;
  }

  // Linux (AppIndicator / StatusNotifier) panels are typically 22-24px.
  return src.resize({ width: 24, height: 24, quality: "best" });
}

function rebuildMenu(): void {
  if (!tray) return;
  const recording = currentPhase !== "idle";
  const paused = currentPhase === "paused";
  const menu = Menu.buildFromTemplate([
    {
      label: recording ? "Stop recording" : "Start recording",
      click: () => handlers?.onToggleRecord(),
    },
    {
      label: paused ? "Resume" : "Pause",
      enabled: recording,
      click: () => handlers?.onTogglePause(),
    },
    {
      label: "Discard current take",
      enabled: recording,
      click: () => handlers?.onDiscard(),
    },
    { type: "separator" },
    {
      label: "Show window",
      click: () => handlers?.onShowWindow(),
    },
    { type: "separator" },
    {
      label: "Quit Y·REC",
      click: () => app.quit(),
    },
  ]);
  tray.setContextMenu(menu);
  const badge = paused ? "PAUSED" : recording ? "REC" : "";
  tray.setToolTip(badge ? `Y·REC - ${badge}` : "Y·REC");
  // macOS has no visible tooltip while recording, so show a short title
  // next to the menu-bar glyph instead.
  if (isMac) tray.setTitle(badge ? ` ${badge}` : "");
}

export function createTray(h: Handlers): void {
  handlers = h;
  if (tray) {
    rebuildMenu();
    return;
  }
  tray = new Tray(buildIcon());
  tray.setToolTip("Y·REC");
  // On macOS a click opens the context menu; on Windows (and the few Linux
  // panels that emit clicks) a left click toggles the window.
  if (!isMac) {
    tray.on("click", () => {
      const win = handlers?.getWindow();
      if (!win || win.isDestroyed()) {
        handlers?.onShowWindow();
        return;
      }
      if (win.isVisible() && !win.isMinimized()) {
        win.hide();
      } else {
        handlers?.onShowWindow();
      }
    });
  }
  rebuildMenu();
}

export function updatePhase(phase: Phase): void {
  currentPhase = phase;
  rebuildMenu();
}

export function destroyTray(): void {
  if (tray) {
    tray.destroy();
    tray = null;
  }
}
