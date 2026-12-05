import { Button } from "../components/Button";
import { OnOff, Segment } from "../components/Segment";
import { Field, Group } from "../components/Field";
import { SectionHeader } from "../components/SectionHeader";
import { Glyph } from "../components/Glyph";
import { useEffect } from "react";
import { useApp, useSystemAudioSupport } from "../state";
import type {
  BitratePreset,
  CodecId,
  CountdownSecs,
  PipCorner,
  QualityId,
} from "../types";

const CODECS: readonly { value: CodecId; label: string; hint?: string }[] = [
  { value: "vp9", label: "VP9", hint: "Best compression" },
  { value: "vp8", label: "VP8", hint: "Widest support" },
  { value: "h264", label: "H.264", hint: "Fastest encode" },
] as const;

const COUNTDOWN: readonly { value: string; label: string }[] = [
  { value: "0", label: "Off" },
  { value: "3", label: "3 s" },
  { value: "5", label: "5 s" },
] as const;

const QUALITIES: readonly { value: QualityId; label: string; hint?: string }[] =
  [
    { value: "hd", label: "720p" },
    { value: "fullhd", label: "1080p" },
    { value: "qhd", label: "1440p" },
  ] as const;

const BITRATES: readonly {
  value: BitratePreset;
  label: string;
  hint: string;
}[] = [
  { value: "standard", label: "Standard", hint: "4 Mbps · 30 FPS" },
  { value: "high", label: "High", hint: "6 Mbps · 60 FPS" },
  { value: "lossless", label: "Lossless", hint: "20 Mbps · 60 FPS" },
] as const;

const CORNERS: readonly { value: PipCorner; label: string }[] = [
  { value: "tl", label: "Top left" },
  { value: "tr", label: "Top right" },
  { value: "bl", label: "Bottom left" },
  { value: "br", label: "Bottom right" },
] as const;

export function ConfigScreen() {
  const { state, dispatch, go } = useApp();
  const { runtime, source } = state;
  const systemAudioOk = useSystemAudioSupport();

  const patch = (p: Partial<typeof runtime>) =>
    dispatch({ type: "PATCH_RUNTIME", patch: p });

  // If this platform cannot capture system audio, never ask the recorder for it.
  useEffect(() => {
    if (!systemAudioOk && runtime.system) patch({ system: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [systemAudioOk, runtime.system]);

  const codecHint = CODECS.find((c) => c.value === runtime.codec)?.hint;
  const bitrateHint = BITRATES.find((b) => b.value === runtime.bitrate)?.hint;

  return (
    <section className="screen screen--with-foot">
      <SectionHeader
        eyebrow="Step 2 of 5"
        title="Set up the take"
        description={
          source ? (
            <>
              Recording <span className="strong">{source.name}</span>.
            </>
          ) : (
            "Choose a source first."
          )
        }
      />

      <Group title="Audio">
        <Field label="Microphone">
          <OnOff
            aria-label="Microphone"
            value={runtime.mic}
            onChange={(mic) => patch({ mic })}
          />
        </Field>
        <Field
          label="System audio"
          help={
            systemAudioOk
              ? undefined
              : "Not available on this system. Record your microphone instead."
          }
          dimmed={!systemAudioOk}
        >
          <OnOff
            aria-label="System audio"
            value={systemAudioOk && runtime.system}
            onChange={(system) => patch({ system })}
            disabled={!systemAudioOk}
          />
        </Field>
      </Group>

      <Group title="Video">
        <Field label="Format" help={`${codecHint ?? ""} · saved as .webm`}>
          <Segment<CodecId>
            aria-label="Format"
            value={runtime.codec}
            options={CODECS}
            onChange={(codec) => patch({ codec })}
          />
        </Field>
        <Field label="Resolution">
          <Segment<QualityId>
            aria-label="Resolution"
            value={runtime.quality}
            options={QUALITIES}
            onChange={(quality) => patch({ quality })}
          />
        </Field>
        <Field label="Quality" help={bitrateHint}>
          <Segment<BitratePreset>
            aria-label="Quality"
            value={runtime.bitrate}
            options={BITRATES}
            onChange={(bitrate) => patch({ bitrate })}
          />
        </Field>
        <Field label="Countdown">
          <Segment<string>
            aria-label="Countdown"
            value={String(runtime.countdown)}
            options={COUNTDOWN}
            onChange={(v) => patch({ countdown: Number(v) as CountdownSecs })}
          />
        </Field>
      </Group>

      <Group title="Overlays">
        <Field label="Cursor highlight">
          <OnOff
            aria-label="Cursor highlight"
            value={runtime.cursorHighlight}
            onChange={(cursorHighlight) => patch({ cursorHighlight })}
          />
        </Field>
        <Field label="Keystrokes">
          <OnOff
            aria-label="Keystrokes"
            value={runtime.keystrokeOverlay}
            onChange={(keystrokeOverlay) => patch({ keystrokeOverlay })}
          />
        </Field>
        <Field label="Webcam">
          <OnOff
            aria-label="Webcam"
            value={runtime.webcam}
            onChange={(webcam) => patch({ webcam })}
          />
        </Field>
        <Field
          label="Webcam corner"
          dimmed={!runtime.webcam}
          help="Overlays are drawn into the video and use some CPU."
        >
          <Segment<PipCorner>
            aria-label="Webcam corner"
            value={runtime.webcamCorner}
            options={CORNERS}
            onChange={(webcamCorner) => patch({ webcamCorner })}
            disabled={!runtime.webcam}
          />
        </Field>
      </Group>

      <footer className="foot">
        <div className="foot__note" />
        <div className="foot__actions">
          <Button
            variant="ghost"
            onClick={() => go("source")}
            iconLeft={<Glyph name="back" size={14} />}
          >
            Back
          </Button>
          <Button
            variant="primary"
            onClick={() => go("ready")}
            iconRight={<Glyph name="forward" size={14} />}
          >
            Continue
          </Button>
        </div>
      </footer>
    </section>
  );
}
