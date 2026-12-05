import type { AppInfo } from "../types";

let infoPromise: Promise<AppInfo> | null = null;

/** App / platform info from the main process, fetched once and cached. */
export function getAppInfo(): Promise<AppInfo> {
  if (!infoPromise) {
    infoPromise = window.yrec.appInfo().catch((e) => {
      infoPromise = null;
      throw e;
    });
  }
  return infoPromise;
}

/** Whether system audio capture is supported here (false on any error). */
export async function systemAudioSupported(): Promise<boolean> {
  try {
    return (await getAppInfo()).systemAudio === true;
  } catch {
    return false;
  }
}
