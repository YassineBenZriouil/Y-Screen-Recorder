import { release } from "node:os";

/**
 * Platform capability detection, shared by the main process and exposed to
 * the renderer through `app:info`.
 */

export const isMac = process.platform === "darwin";
export const isWindows = process.platform === "win32";
export const isLinux = process.platform === "linux";

/** Darwin kernel major version (22 = macOS 13 Ventura, 23 = 14 Sonoma...). */
function darwinMajor(): number {
  const major = parseInt(release().split(".")[0] ?? "0", 10);
  return Number.isFinite(major) ? major : 0;
}

/**
 * True when a Linux session is running on Wayland. Screen capture then goes
 * through xdg-desktop-portal + PipeWire: every desktopCapturer.getSources()
 * call opens the system picker and only one source is returned.
 */
export function isWayland(): boolean {
  if (!isLinux) return false;
  return (
    process.env.XDG_SESSION_TYPE === "wayland" ||
    Boolean(process.env.WAYLAND_DISPLAY)
  );
}

/**
 * Whether system ("loopback") audio capture works on this OS.
 *
 * - Windows: WASAPI loopback, always available.
 * - macOS 13+: Chromium captures system audio via ScreenCaptureKit
 *   (macOS 13 - 14.1) or the CoreAudio Tap API (14.2+, default since
 *   Electron 39; needs NSAudioCaptureUsageDescription in Info.plist and the
 *   "System Audio Recording" privacy permission). macOS 12 has no API.
 * - Linux: Electron documents loopback as unsupported, so we never offer it.
 */
export function systemAudioSupported(): boolean {
  if (isWindows) return true;
  if (isMac) return darwinMajor() >= 22;
  return false;
}
