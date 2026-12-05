import { Button } from "../components/Button";
import { Preview } from "../components/Preview";
import { Timecode } from "../components/Timecode";
import { Glyph } from "../components/Glyph";
import { SectionHeader } from "../components/SectionHeader";
import { useApp } from "../state";

interface Props {
  onSave: () => void;
  onDiscard: () => void;
  onAgain: () => void;
  onCopyBlob: () => void;
  saving: boolean;
  autoSave: boolean;
}

function fmtBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

export function ReviewScreen({
  onSave,
  onDiscard,
  onAgain,
  onCopyBlob,
  saving,
  autoSave,
}: Props) {
  const { state, go } = useApp();
  const take = state.take;

  if (!take) {
    return (
      <section className="screen screen--center">
        <div className="empty empty--bare">
          <div className="empty__title">Nothing to review</div>
          <div className="empty__text">Record a take first.</div>
        </div>
        <div>
          <Button variant="primary" onClick={() => go("home")}>
            Back to recordings
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="screen screen--wide screen--with-foot">
      <SectionHeader
        eyebrow="Step 5 of 5"
        title="Review the take"
        description={
          autoSave
            ? "Auto-save could not write this take. Save it manually."
            : "Play it back, then save it to disk."
        }
      />

      <Preview src={take.url} controls muted={false} autoPlay={false} />

      <dl className="facts">
        <div className="facts__item">
          <dt className="row__label">Length</dt>
          <dd className="facts__value">
            <Timecode ms={take.durationMs} variant="static" size="md" />
          </dd>
        </div>
        <div className="facts__item">
          <dt className="row__label">Source</dt>
          <dd className="facts__value" title={take.sourceName}>{take.sourceName}</dd>
        </div>
        <div className="facts__item">
          <dt className="row__label">Format</dt>
          <dd className="facts__value">
            {take.codec.toUpperCase()} · .{take.extension}
          </dd>
        </div>
        <div className="facts__item">
          <dt className="row__label">Audio</dt>
          <dd className="facts__value facts__value--cap">{take.audioLabel}</dd>
        </div>
        <div className="facts__item">
          <dt className="row__label">Size</dt>
          <dd className="facts__value">{fmtBytes(take.sizeBytes)}</dd>
        </div>
      </dl>

      <footer className="foot">
        <div className="foot__note">
          <Button
            variant="danger"
            onClick={onDiscard}
            iconLeft={<Glyph name="trash" size={14} />}
          >
            Throw away
          </Button>
        </div>
        <div className="foot__actions">
          <Button
            variant="ghost"
            onClick={onCopyBlob}
            iconLeft={<Glyph name="download" size={14} />}
            title="Save a copy to your Downloads folder"
          >
            Download
          </Button>
          <Button
            variant="ghost"
            onClick={onAgain}
            iconLeft={<Glyph name="reload" size={14} />}
          >
            Record again
          </Button>
          <Button
            variant="primary"
            onClick={onSave}
            loading={saving}
            iconLeft={<Glyph name="save" size={14} />}
          >
            {saving ? "Saving…" : "Save"}
          </Button>
        </div>
      </footer>
    </section>
  );
}
