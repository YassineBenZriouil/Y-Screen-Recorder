import { globalShortcut, BrowserWindow } from "electron";
import type { Shortcuts } from "./store";

export type ShortcutKey = keyof Shortcuts;

let registeredMap: Partial<Record<ShortcutKey, string>> = {};

type WindowRef = BrowserWindow | null | (() => BrowserWindow | null);

function send(ref: WindowRef, key: ShortcutKey) {
    const win = typeof ref === "function" ? ref() : ref;
    if (!win || win.isDestroyed()) return;
    win.webContents.send("shortcut:fired", key);
}

/**
 * Register the global shortcuts. Pass a getter so the handlers keep working
 * when the window is re-created (macOS keeps the app alive with no window).
 */
export function registerAll(win: WindowRef, shortcuts: Shortcuts): void {
    unregisterAll();
    const keys: ShortcutKey[] = ["record", "stop", "pause", "discard"];
    for (const key of keys) {
        const accel = shortcuts[key];
        if (!accel) continue;
        try {
            const ok = globalShortcut.register(accel, () => send(win, key));
            if (ok) registeredMap[key] = accel;
        } catch {
            /* silently skip conflicts */
        }
    }
}

export function unregisterAll(): void {
    for (const accel of Object.values(registeredMap)) {
        if (accel) {
            try { globalShortcut.unregister(accel); } catch { /* ignore */ }
        }
    }
    registeredMap = {};
}
