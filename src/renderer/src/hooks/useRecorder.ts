import { useCallback, useEffect, useRef, useState } from "react";
import type {
  BitratePreset,
  CodecId,
  OverlaySettings,
  QualityId,
  SourceInfo,
} from "../types";
import { buildCompositor, keyLabel, type Compositor } from "../utils/compose";
import { getAppInfo } from "../utils/platform";

export type RecorderPhase =
  | "idle"
  | "arming"
  | "recording"
  | "paused"
  | "stopping";

interface ArmArgs {
  source: SourceInfo;
  audio: { mic: boolean; system: boolean };
  codec: CodecId;
  quality: QualityId;
  bitrate: BitratePreset;
  overlays: OverlaySettings;
}

export interface RecordingResult {
  blob: Blob;
  mime: string;
  extension: string;
  durationMs: number;
  codec: CodecId;
  thumbnail?: string;
}

const MIME_MAP: Record<CodecId, string> = {
  vp9: "video/webm; codecs=vp9",
  vp8: "video/webm; codecs=vp8",
  h264: "video/webm; codecs=h264",
};

interface MimeChoice {
  mime: string;
  extension: "webm" | "mp4";
  codec: CodecId;
}

const QUALITY: Record<QualityId, { width: number; height: number }> = {
  hd: { width: 1280, height: 720 },
  fullhd: { width: 1920, height: 1080 },
  qhd: { width: 2560, height: 1440 },
};

const BITRATES: Record<BitratePreset, { bps: number; fps: number }> = {
  standard: { bps: 4_000_000, fps: 30 },
  high: { bps: 6_000_000, fps: 60 },
  lossless: { bps: 20_000_000, fps: 60 },
};

/**
 * Pick a MediaRecorder container/codec. Encoder availability differs per
 * platform (H.264 depends on the OS / GPU encoder), so fall back through
 * VP9 -> VP8 -> H.264 -> any WebM -> MP4.
 */
function chooseMime(preferred: CodecId): MimeChoice {
  const candidates: MimeChoice[] = [
    { mime: MIME_MAP[preferred], extension: "webm", codec: preferred },
    { mime: MIME_MAP.vp9, extension: "webm", codec: "vp9" },
    { mime: MIME_MAP.vp8, extension: "webm", codec: "vp8" },
    { mime: MIME_MAP.h264, extension: "webm", codec: "h264" },
    { mime: "video/webm", extension: "webm", codec: preferred },
    { mime: "video/mp4; codecs=avc1", extension: "mp4", codec: "h264" },
    { mime: "video/mp4", extension: "mp4", codec: "h264" },
  ];
  if (typeof MediaRecorder !== "undefined") {
    for (const c of candidates) {
      if (MediaRecorder.isTypeSupported(c.mime)) return c;
    }
  }
  return { mime: "video/webm", extension: "webm", codec: preferred };
}

const errMsg = (e: unknown) => (e instanceof Error ? e.message : String(e));

function stopStream(s: MediaStream | null | undefined) {
  s?.getTracks().forEach((t) => t.stop());
}

/** A live audio track, or null if the track is missing / already ended. */
function liveAudio(s: MediaStream): MediaStreamTrack | null {
  const t = s.getAudioTracks().find((a) => a.readyState === "live");
  return t ?? null;
}

/**
 * MediaRecorder only records the first audio track, so mic + system audio
 * have to be mixed into a single track.
 */
function mixAudio(tracks: MediaStreamTrack[]): {
  track: MediaStreamTrack;
  ctx: AudioContext;
} {
  const ctx = new AudioContext();
  const dest = ctx.createMediaStreamDestination();
  for (const t of tracks) {
    ctx.createMediaStreamSource(new MediaStream([t])).connect(dest);
  }
  void ctx.resume().catch(() => undefined);
  return { track: dest.stream.getAudioTracks()[0], ctx };
}

export interface UseRecorderApi {
  phase: RecorderPhase;
  stream: MediaStream | null;
  startedAt: number | null;
  accumulatedMs: number;
  arm: (args: ArmArgs) => Promise<void>;
  start: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => Promise<RecordingResult | null>;
  cancel: () => void;
  /** Fatal capture / recorder errors (and legacy non-fatal messages). */
  error: string | null;
  /**
   * Non-fatal problems while arming, e.g. system audio, mic or webcam
   * unavailable. The recording still works without that input.
   */
  warning: string | null;
  onTrackDropped: (cb: () => void) => () => void;
}

export function useRecorder(): UseRecorderApi {
  const [phase, setPhase] = useState<RecorderPhase>("idle");
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [accumulatedMs, setAccumulatedMs] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const mimeRef = useRef<MimeChoice>({
    mime: "video/webm",
    extension: "webm",
    codec: "vp9",
  });
  const codecRef = useRef<CodecId>("vp9");
  const bpsRef = useRef<number>(BITRATES.high.bps);
  /** Extra tracks (original mic / system audio) to stop on teardown. */
  const extraTracksRef = useRef<MediaStreamTrack[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const stopResolverRef = useRef<((r: RecordingResult | null) => void) | null>(
    null,
  );
  const accRef = useRef<number>(0);
  const startedRef = useRef<number | null>(null);
  const rawStreamRef = useRef<MediaStream | null>(null);
  const outputStreamRef = useRef<MediaStream | null>(null);
  const compositorRef = useRef<Compositor | null>(null);
  const previewStreamRef = useRef<MediaStream | null>(null);
  const trackDropListeners = useRef<Set<() => void>>(new Set());
  const kbHandlerRef = useRef<((e: KeyboardEvent) => void) | null>(null);
  const clickHandlerRef = useRef<((e: MouseEvent) => void) | null>(null);

  const setAcc = (v: number) => {
    accRef.current = v;
    setAccumulatedMs(v);
  };
  const setStart = (v: number | null) => {
    startedRef.current = v;
    setStartedAt(v);
  };
  const setPreview = (s: MediaStream | null) => {
    previewStreamRef.current = s;
    setStream(s);
  };

  const emitTrackDropped = useCallback(() => {
    for (const cb of trackDropListeners.current) cb();
  }, []);

  const arm = useCallback(
    async ({ source, audio, codec, quality, bitrate, overlays }: ArmArgs) => {
      setError(null);
      setWarning(null);
      setPhase("arming");
      const warnings: string[] = [];
      const warn = (m: string) => {
        warnings.push(m);
        setWarning(warnings.join(" · "));
      };
      try {
        const size = QUALITY[quality];
        const rate = BITRATES[bitrate];
        const info = await getAppInfo().catch(() => null);
        const platform = info?.platform;
        // Ignore the system-audio request where it cannot work (Linux,
        // macOS < 13) instead of failing the whole capture.
        const wantSystem = audio.system && info?.systemAudio === true;

        const legacyVideo = {
          mandatory: {
            chromeMediaSource: "desktop",
            chromeMediaSourceId: source.id,
            minFrameRate: rate.fps === 60 ? 30 : rate.fps,
            maxFrameRate: rate.fps,
            minWidth: size.width,
            maxWidth: size.width,
            minHeight: size.height,
            maxHeight: size.height,
          },
        } as unknown as MediaTrackConstraints;

        let videoStream: MediaStream | null = null;
        let systemTrack: MediaStreamTrack | null = null;

        if (wantSystem) {
          // 1) getDisplayMedia: main grants our source + "loopback" audio
          //    (WASAPI on Windows, ScreenCaptureKit / CoreAudio Tap on macOS).
          try {
            await window.yrec.prepareCapture({
              sourceId: source.id,
              systemAudio: true,
            });
            const s = await navigator.mediaDevices.getDisplayMedia({
              video: {
                width: { max: size.width },
                height: { max: size.height },
                frameRate: { ideal: rate.fps, max: rate.fps },
              },
              audio: true,
            });
            videoStream = s;
            systemTrack = liveAudio(s);
            // macOS hands back an already-ended track when the System Audio
            // Recording permission is missing - drop it, keep the video.
            for (const t of s.getAudioTracks()) {
              s.removeTrack(t);
              if (t !== systemTrack) t.stop();
            }
          } catch (e) {
            stopStream(videoStream);
            videoStream = null;
            console.warn("getDisplayMedia with system audio failed:", e);
          }

          // 2) Windows legacy path: desktop audio through getUserMedia.
          if (!videoStream && platform === "win32") {
            try {
              const s = await navigator.mediaDevices.getUserMedia({
                audio: {
                  mandatory: { chromeMediaSource: "desktop" },
                } as unknown as MediaTrackConstraints,
                video: legacyVideo,
              });
              videoStream = s;
              systemTrack = liveAudio(s);
              for (const t of s.getAudioTracks()) {
                s.removeTrack(t);
                if (t !== systemTrack) t.stop();
              }
            } catch (e) {
              console.warn("legacy desktop audio capture failed:", e);
            }
          }

          if (!systemTrack) {
            warn(
              platform === "darwin"
                ? "System audio unavailable - allow Y-REC under System Settings > Privacy & Security > Screen & System Audio Recording, then relaunch. Recording video without it."
                : "System audio unavailable. Recording without it.",
            );
          }
        }

        // 3) Video-only capture (always works if screen capture is allowed).
        if (!videoStream) {
          videoStream = await navigator.mediaDevices.getUserMedia({
            audio: false,
            video: legacyVideo,
          });
        }

        const raw = videoStream;
        // Register early so teardown() releases it if a later step throws.
        rawStreamRef.current = raw;

        let micTrack: MediaStreamTrack | null = null;
        if (audio.mic) {
          try {
            const mic = await navigator.mediaDevices.getUserMedia({
              audio: true,
              video: false,
            });
            micTrack = liveAudio(mic);
            if (!micTrack) {
              stopStream(mic);
              warn("Mic unavailable. Recording without it.");
            }
          } catch (e) {
            warn(`Mic unavailable: ${errMsg(e)}`);
          }
        }

        // Combine audio into a single track (MediaRecorder only records one).
        const audioTracks = [systemTrack, micTrack].filter(
          (t): t is MediaStreamTrack => t !== null,
        );
        if (audioTracks.length === 1) {
          raw.addTrack(audioTracks[0]);
        } else if (audioTracks.length > 1) {
          try {
            const mixed = mixAudio(audioTracks);
            audioCtxRef.current = mixed.ctx;
            extraTracksRef.current.push(...audioTracks);
            raw.addTrack(mixed.track);
          } catch (e) {
            // Fall back to the mic only rather than losing all audio.
            warn(`Could not mix audio: ${errMsg(e)}`);
            if (systemTrack) systemTrack.stop();
            if (micTrack) raw.addTrack(micTrack);
          }
        }

        // Track drop detection - if the source window closes we bail gracefully.
        for (const t of raw.getVideoTracks()) {
          t.addEventListener("ended", emitTrackDropped);
        }

        rawStreamRef.current = raw;
        codecRef.current = codec;
        bpsRef.current = rate.bps;

        let outputStream: MediaStream = raw;
        if (
          overlays.cursorHighlight ||
          overlays.keystrokeOverlay ||
          overlays.webcam
        ) {
          const comp = buildCompositor({
            screenStream: raw,
            flags: overlays,
            fps: rate.fps,
          });
          compositorRef.current = comp;
          outputStream = comp.stream;

          if (overlays.webcam) {
            try {
              const cam = await navigator.mediaDevices.getUserMedia({
                video: { width: 640, height: 480 },
                audio: false,
              });
              comp.refs.webcamStream = cam;
            } catch (e) {
              warn(`Webcam unavailable: ${errMsg(e)}`);
            }
          }

          if (overlays.cursorHighlight) {
            // Global click flash - mousedown fires inside app window;
            // outside-window clicks can't be observed without native hook.
            const ch = () => {
              comp.refs.cursorFlashUntil = performance.now() + 400;
            };
            window.addEventListener("mousedown", ch, true);
            clickHandlerRef.current = ch;
          }
          if (overlays.keystrokeOverlay) {
            const kh = (e: KeyboardEvent) => {
              comp.refs.keystrokes.push({
                key: keyLabel(e),
                expires: performance.now() + 1600,
              });
            };
            window.addEventListener("keydown", kh, true);
            kbHandlerRef.current = kh;
          }
          // Wait for compositor's <video> to load before flipping the
          // recorder over to the canvas stream - otherwise the first
          // frames come out black.
          await comp.ready;
        }

        outputStreamRef.current = outputStream;
        setPreview(outputStream);
      } catch (e) {
        teardown();
        setPhase("idle");
        const msg = e instanceof Error ? e.message : "Capture failed";
        setError(msg);
        throw new Error(msg);
      }
    },
    [emitTrackDropped],
  );

  const start = useCallback(() => {
    const s = outputStreamRef.current;
    if (!s) {
      setError("Stream not armed");
      return;
    }
    const choice = chooseMime(codecRef.current);
    mimeRef.current = choice;

    let rec: MediaRecorder;
    try {
      rec = new MediaRecorder(s, {
        mimeType: choice.mime,
        videoBitsPerSecond: bpsRef.current,
      });
    } catch (e) {
      setError(`Recorder init: ${e instanceof Error ? e.message : String(e)}`);
      return;
    }

    chunksRef.current = [];
    rec.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
    };
    rec.onstop = () => {
      const blob = new Blob(chunksRef.current, {
        type: mimeRef.current.mime.split(";")[0],
      });
      const result: RecordingResult = {
        blob,
        mime: mimeRef.current.mime,
        extension: mimeRef.current.extension,
        durationMs: accRef.current,
        codec: mimeRef.current.codec,
      };
      captureThumbnail().then((thumb) => {
        if (thumb) result.thumbnail = thumb;
        stopResolverRef.current?.(result);
        stopResolverRef.current = null;
        teardown();
        setPhase("idle");
      });
    };
    rec.onerror = (e: Event) => {
      const err = (e as { error?: DOMException }).error;
      setError(`Recorder error: ${err?.message ?? "unknown"}`);
    };

    recorderRef.current = rec;
    rec.start(1000);
    setAcc(0);
    setStart(Date.now());
    setPhase("recording");
  }, []);

  const captureThumbnail = async (): Promise<string | undefined> => {
    const s = outputStreamRef.current;
    if (!s) return undefined;
    try {
      const video = document.createElement("video");
      video.srcObject = s;
      video.muted = true;
      await video.play();
      const w = 320;
      const h = Math.round((video.videoHeight / video.videoWidth) * w) || 180;
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const cx = c.getContext("2d");
      if (!cx) return undefined;
      cx.drawImage(video, 0, 0, w, h);
      video.pause();
      return c.toDataURL("image/png");
    } catch {
      return undefined;
    }
  };

  const pause = useCallback(() => {
    const r = recorderRef.current;
    if (!r || r.state !== "recording") return;
    r.pause();
    if (startedRef.current !== null) {
      setAcc(accRef.current + (Date.now() - startedRef.current));
      setStart(null);
    }
    setPhase("paused");
  }, []);

  const resume = useCallback(() => {
    const r = recorderRef.current;
    if (!r || r.state !== "paused") return;
    r.resume();
    setStart(Date.now());
    setPhase("recording");
  }, []);

  const stop = useCallback((): Promise<RecordingResult | null> => {
    const r = recorderRef.current;
    if (!r) return Promise.resolve(null);
    if (phase === "recording" && startedRef.current !== null) {
      setAcc(accRef.current + (Date.now() - startedRef.current));
      setStart(null);
    }
    setPhase("stopping");
    return new Promise<RecordingResult | null>((resolve) => {
      stopResolverRef.current = resolve;
      try {
        r.stop();
      } catch {
        resolve(null);
      }
    });
  }, [phase]);

  const cancel = useCallback(() => {
    const r = recorderRef.current;
    chunksRef.current = [];
    if (r && (r.state === "recording" || r.state === "paused")) {
      try {
        r.stop();
      } catch {
        /* noop */
      }
    }
    stopResolverRef.current?.(null);
    stopResolverRef.current = null;
    teardown();
    setAcc(0);
    setStart(null);
    setPhase("idle");
  }, []);

  const teardown = () => {
    if (compositorRef.current) {
      compositorRef.current.refs.webcamStream
        ?.getTracks()
        .forEach((t) => t.stop());
      compositorRef.current.stop();
      compositorRef.current = null;
    }
    if (rawStreamRef.current) {
      rawStreamRef.current.getTracks().forEach((t) => t.stop());
      rawStreamRef.current = null;
    }
    extraTracksRef.current.forEach((t) => t.stop());
    extraTracksRef.current = [];
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    outputStreamRef.current = null;
    setPreview(null);
    recorderRef.current = null;
    if (clickHandlerRef.current) {
      window.removeEventListener("mousedown", clickHandlerRef.current, true);
      clickHandlerRef.current = null;
    }
    if (kbHandlerRef.current) {
      window.removeEventListener("keydown", kbHandlerRef.current, true);
      kbHandlerRef.current = null;
    }
  };

  const onTrackDropped = useCallback((cb: () => void) => {
    trackDropListeners.current.add(cb);
    return () => {
      trackDropListeners.current.delete(cb);
    };
  }, []);

  useEffect(() => () => cancel(), [cancel]);

  return {
    phase,
    stream,
    startedAt,
    accumulatedMs,
    arm,
    start,
    pause,
    resume,
    stop,
    cancel,
    error,
    warning,
    onTrackDropped,
  };
}
