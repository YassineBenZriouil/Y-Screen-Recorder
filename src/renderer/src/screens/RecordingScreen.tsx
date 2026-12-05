import { Button } from "../components/Button";
import { Preview } from "../components/Preview";
import { LiveTimecode } from "../components/Timecode";
import { Glyph } from "../components/Glyph";
import { Kbd } from "../components/Kbd";
import { useApp } from "../state";
import { useHotkeys } from "../hooks/useHotkeys";
import type { RecorderPhase } from "../hooks/useRecorder";

interface Props {
  phase: RecorderPhase;
  stream: MediaStream | null;
  startedAt: number | null;
  accumulatedMs: number;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onDiscard: () => void;
}

export function RecordingScreen({
  phase,
  stream,
  startedAt,
  accumulatedMs,
  onPause,
  onResume,
  onStop,
  onDiscard,
}: Props) {
  const { state } = useApp();
  const { source, runtime } = state;
  const isPaused = phase === "paused";

  useHotkeys({
    s: onStop,
    p: () => (isPaused ? onResume() : onPause()),
  });

  const audioLabel =
    [runtime.mic && "Microphone", runtime.system && "System audio"]
      .filter(Boolean)
      .join(" + ") || "No audio";

  return (
    <section className={"screen screen--wide rec" + (isPaused ? " rec--paused" : "")}>
      <header className="rec__head">
        <div className="rec__status">
          <span className="rec__dot" aria-hidden />
          <span>{isPaused ? "Paused" : "Recording"}</span>
        </div>
        <LiveTimecode
          startedAt={startedAt}
          accumulatedMs={accumulatedMs}
          running={phase === "recording"}
          variant={isPaused ? "paused" : "live"}
          size="xl"
        />
        <div className="rec__meta">
          <span className="rec__source" title={source?.name}>{source?.name ?? "Unknown source"}</span>
          <span className="sep" aria-hidden>·</span>
          <span>{audioLabel}</span>
          <span className="sep" aria-hidden>·</span>
          <span>{runtime.codec.toUpperCase()}</span>
        </div>
      </header>

      <Preview stream={stream} />

      <footer className="rec__actions">
        <Button
          variant="danger"
          onClick={onDiscard}
          iconLeft={<Glyph name="trash" size={14} />}
        >
          Discard
        </Button>
        <div className="rec__actions-main">
          <Button
            variant="ghost"
            size="lg"
            onClick={isPaused ? onResume : onPause}
            iconLeft={<Glyph name={isPaused ? "play" : "pause"} />}
          >
            {isPaused ? "Resume" : "Pause"} <Kbd>P</Kbd>
          </Button>
          <Button
            variant="primary"
            size="lg"
            onClick={onStop}
            iconLeft={<Glyph name="stop" />}
          >
            Stop <Kbd>S</Kbd>
          </Button>
        </div>
      </footer>
    </section>
  );
}
