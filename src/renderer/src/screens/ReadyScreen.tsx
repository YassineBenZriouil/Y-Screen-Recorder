import { Button } from "../components/Button";
import { Glyph } from "../components/Glyph";
import { SectionHeader } from "../components/SectionHeader";
import { Kbd } from "../components/Kbd";
import { useApp } from "../state";
import { useHotkeys } from "../hooks/useHotkeys";

interface Props {
    onArm: () => void;
}

const RESOLUTION = { hd: "1280 × 720", fullhd: "1920 × 1080", qhd: "2560 × 1440" } as const;
const BITRATE = {
    standard: "4 Mbps · 30 fps",
    high: "6 Mbps · 60 fps",
    lossless: "20 Mbps · 60 fps",
} as const;
const CORNER = { tl: "top left", tr: "top right", bl: "bottom left", br: "bottom right" } as const;

export function ReadyScreen({ onArm }: Props) {
    const { state, go } = useApp();
    const { source, runtime } = state;

    useHotkeys({
        r: () => onArm(),
        Escape: () => go("config"),
    });

    if (!source) {
        return (
            <section className="screen screen--center">
                <div className="empty empty--bare">
                    <div className="empty__title">No source selected</div>
                    <div className="empty__text">Pick a screen or a window to record.</div>
                </div>
                <div>
                    <Button variant="primary" onClick={() => go("source")}>
                        Choose a source
                    </Button>
                </div>
            </section>
        );
    }

    const audio =
        [runtime.mic && "Microphone", runtime.system && "System audio"]
            .filter(Boolean)
            .join(" + ") || "None";

    const overlays =
        [
            runtime.cursorHighlight && "Cursor",
            runtime.keystrokeOverlay && "Keystrokes",
            runtime.webcam && `Webcam, ${CORNER[runtime.webcamCorner]}`,
        ]
            .filter(Boolean)
            .join(" · ") || "None";

    const rows: [string, string][] = [
        ["Audio", audio],
        ["Format", `${runtime.codec.toUpperCase()} · .webm`],
        ["Resolution", RESOLUTION[runtime.quality]],
        ["Quality", BITRATE[runtime.bitrate]],
        ["Countdown", runtime.countdown === 0 ? "Off" : `${runtime.countdown} s`],
        ["Overlays", overlays],
    ];

    return (
        <section className="screen">
            <SectionHeader
                eyebrow="Step 3 of 5"
                title="Ready when you are"
                description="Check the setup, then start."
            />

            <div className="card card--flush ready">
                <div className="ready__source">
                    <img src={source.thumbnail} alt="" className="ready__thumb" />
                    <div className="ready__source-text">
                        <div className="row__label">{source.kind === "screen" ? "Screen" : "Window"}</div>
                        <div className="ready__name" title={source.name}>{source.name}</div>
                    </div>
                </div>
                <dl className="summary">
                    {rows.map(([k, v]) => (
                        <div key={k} className="summary__row">
                            <dt className="row__label">{k}</dt>
                            <dd className="summary__value">{v}</dd>
                        </div>
                    ))}
                </dl>
            </div>

            <div className="start">
                <Button
                    variant="primary"
                    size="lg"
                    fullWidth
                    onClick={onArm}
                    iconLeft={<Glyph name="record" />}
                >
                    Start recording
                </Button>
                <div className="start__hints">
                    <span className="hint">
                        <Kbd>R</Kbd> start
                    </span>
                    <span className="hint">
                        <Kbd>Esc</Kbd> back to setup
                    </span>
                    <Button variant="quiet" size="sm" onClick={() => go("config")}>
                        Adjust
                    </Button>
                </div>
            </div>
        </section>
    );
}
