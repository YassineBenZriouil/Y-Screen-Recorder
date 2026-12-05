import { useEffect, useState } from "react";
import { Button } from "../components/Button";
import { OnOff, Segment } from "../components/Segment";
import { Field, Group } from "../components/Field";
import { SectionHeader } from "../components/SectionHeader";
import { Glyph } from "../components/Glyph";
import { Kbd, Keys } from "../components/Kbd";
import { useSettings } from "../hooks/useSettings";
import { useConfirm } from "../components/ConfirmDialog";
import { useHotkeys } from "../hooks/useHotkeys";
import { useApp, useSystemAudioSupport } from "../state";
import type {
    BitratePreset,
    CodecId,
    PipCorner,
    QualityId,
    Settings,
    Theme,
} from "../types";

const THEMES: readonly { value: Theme; label: string }[] = [
    { value: "dark", label: "Dark" },
    { value: "light", label: "Light" },
] as const;

const CODECS: readonly { value: CodecId; label: string }[] = [
    { value: "vp9", label: "VP9" },
    { value: "vp8", label: "VP8" },
    { value: "h264", label: "H.264" },
] as const;

const QUALITIES: readonly { value: QualityId; label: string }[] = [
    { value: "hd", label: "720p" },
    { value: "fullhd", label: "1080p" },
    { value: "qhd", label: "1440p" },
] as const;

const BITRATES: readonly { value: BitratePreset; label: string; hint: string }[] = [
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

const COUNTDOWN: readonly { value: string; label: string }[] = [
    { value: "0", label: "Off" },
    { value: "3", label: "3 s" },
    { value: "5", label: "5 s" },
] as const;

const TEMPLATE_TOKENS = [
    "{date}",
    "{time}",
    "{counter}",
    "{year}",
    "{month}",
    "{day}",
    "{hour}",
    "{minute}",
    "{second}",
];

function patchDefaults(prev: Settings, patch: Partial<Settings["defaults"]>): Partial<Settings> {
    return { defaults: { ...prev.defaults, ...patch } };
}

function patchShortcuts(prev: Settings, patch: Partial<Settings["shortcuts"]>): Partial<Settings> {
    return { shortcuts: { ...prev.shortcuts, ...patch } };
}

export function SettingsScreen() {
    const { settings, update, reset } = useSettings();
    const { goBack } = useApp();
    const confirm = useConfirm();
    const systemAudioOk = useSystemAudioSupport();

    const [recordingKey, setRecordingKey] = useState<
        keyof Settings["shortcuts"] | null
    >(null);

    useHotkeys({
        Escape: () => {
            // Esc closes an open dialog first; only go back when none is open.
            if (!recordingKey && !document.querySelector(".dialog")) goBack();
        },
    });

    useEffect(() => {
        if (!recordingKey) return;
        const onKey = (e: KeyboardEvent) => {
            e.preventDefault();
            e.stopPropagation();
            if (e.key === "Escape") {
                setRecordingKey(null);
                return;
            }
            const parts: string[] = [];
            if (e.ctrlKey) parts.push("Control");
            if (e.metaKey) parts.push("CommandOrControl");
            if (e.altKey) parts.push("Alt");
            if (e.shiftKey) parts.push("Shift");
            const k = e.key;
            if (["Control", "Meta", "Alt", "Shift"].includes(k)) return;
            const primary = k.length === 1 ? k.toUpperCase() : k;
            parts.push(primary);
            const accel = Array.from(new Set(parts)).join("+");
            if (settings) {
                void update(patchShortcuts(settings, { [recordingKey]: accel }));
            }
            setRecordingKey(null);
        };
        window.addEventListener("keydown", onKey, true);
        return () => window.removeEventListener("keydown", onKey, true);
    }, [recordingKey, settings, update]);

    if (!settings) return null;

    const doReset = async () => {
        const ok = await confirm({
            title: "Reset all settings?",
            message:
                "All preferences will return to their defaults. Your saved recordings are not affected.",
            confirmLabel: "Reset",
            cancelLabel: "Keep my settings",
            destructive: true,
            icon: "reload",
        });
        if (!ok) return;
        await reset();
    };

    const pickDir = async () => {
        const next = await window.yrec.pickDirectory(settings.defaultSaveDir);
        if (next) void update({ defaultSaveDir: next });
    };

    const bitrateHint = BITRATES.find((b) => b.value === settings.defaults.bitrate)?.hint;

    const SHORTCUT_ROWS = [
        { key: "record" as const, label: "Start or stop" },
        { key: "stop" as const, label: "Stop" },
        { key: "pause" as const, label: "Pause or resume" },
        { key: "discard" as const, label: "Discard the take" },
    ];

    return (
        <section className="screen">
            <SectionHeader
                title="Settings"
                description="Saved automatically."
                right={
                    <Button variant="ghost" onClick={goBack} iconLeft={<Glyph name="back" size={14} />}>
                        Done
                    </Button>
                }
            />

            <Group title="General">
                <Field label="Theme">
                    <Segment<Theme>
                        aria-label="Theme"
                        value={settings.theme}
                        options={THEMES}
                        onChange={(theme) => update({ theme })}
                    />
                </Field>
                <Field label="Save folder" stacked>
                    <div className="path">
                        <code className="path__value" title={settings.defaultSaveDir}>
                            {settings.defaultSaveDir}
                        </code>
                        <Button variant="ghost" size="sm" onClick={pickDir}>
                            Choose…
                        </Button>
                    </div>
                </Field>
                <Field
                    label="File name"
                    stacked
                    help={<>Tokens: {TEMPLATE_TOKENS.map((t) => <code key={t} className="token">{t}</code>)}</>}
                >
                    <input
                        type="text"
                        className="input"
                        aria-label="File name template"
                        value={settings.filenameTemplate}
                        onChange={(e) => update({ filenameTemplate: e.target.value })}
                        placeholder="y-rec-{date}-{time}"
                    />
                </Field>
                <Field label="Auto-save" help="Skip the save dialog and write to the save folder.">
                    <OnOff
                        aria-label="Auto-save"
                        value={settings.autoSave}
                        onChange={(autoSave) => update({ autoSave })}
                    />
                </Field>
                <Field
                    label="Hide while recording"
                    help="Minimise the window during a take. It comes back when you stop."
                >
                    <OnOff
                        aria-label="Hide while recording"
                        value={settings.hideWindowWhileRecording}
                        onChange={(hideWindowWhileRecording) => update({ hideWindowWhileRecording })}
                    />
                </Field>
            </Group>

            <Group title="Recording defaults">
                <Field label="Microphone">
                    <OnOff
                        aria-label="Microphone"
                        value={settings.defaults.mic}
                        onChange={(mic) => update(patchDefaults(settings, { mic }))}
                    />
                </Field>
                <Field
                    label="System audio"
                    dimmed={!systemAudioOk}
                    help={systemAudioOk ? undefined : "Not available on this system."}
                >
                    <OnOff
                        aria-label="System audio"
                        value={systemAudioOk && settings.defaults.system}
                        onChange={(system) => update(patchDefaults(settings, { system }))}
                        disabled={!systemAudioOk}
                    />
                </Field>
                <Field label="Format" help="Always saved as .webm.">
                    <Segment<CodecId>
                        aria-label="Format"
                        value={settings.defaults.codec}
                        options={CODECS}
                        onChange={(codec) => update(patchDefaults(settings, { codec }))}
                    />
                </Field>
                <Field label="Resolution">
                    <Segment<QualityId>
                        aria-label="Resolution"
                        value={settings.defaults.quality}
                        options={QUALITIES}
                        onChange={(quality) => update(patchDefaults(settings, { quality }))}
                    />
                </Field>
                <Field label="Quality" help={bitrateHint}>
                    <Segment<BitratePreset>
                        aria-label="Quality"
                        value={settings.defaults.bitrate}
                        options={BITRATES}
                        onChange={(bitrate) => update(patchDefaults(settings, { bitrate }))}
                    />
                </Field>
                <Field label="Countdown">
                    <Segment<string>
                        aria-label="Countdown"
                        value={String(settings.defaults.countdown)}
                        options={COUNTDOWN}
                        onChange={(v) =>
                            update(patchDefaults(settings, { countdown: Number(v) as 0 | 3 | 5 }))
                        }
                    />
                </Field>
                <Field label="Cursor highlight">
                    <OnOff
                        aria-label="Cursor highlight"
                        value={settings.defaults.cursorHighlight}
                        onChange={(cursorHighlight) => update(patchDefaults(settings, { cursorHighlight }))}
                    />
                </Field>
                <Field label="Keystrokes">
                    <OnOff
                        aria-label="Keystrokes"
                        value={settings.defaults.keystrokeOverlay}
                        onChange={(keystrokeOverlay) => update(patchDefaults(settings, { keystrokeOverlay }))}
                    />
                </Field>
                <Field label="Webcam">
                    <OnOff
                        aria-label="Webcam"
                        value={settings.defaults.webcam}
                        onChange={(webcam) => update(patchDefaults(settings, { webcam }))}
                    />
                </Field>
                <Field label="Webcam corner" dimmed={!settings.defaults.webcam}>
                    <Segment<PipCorner>
                        aria-label="Webcam corner"
                        value={settings.defaults.webcamCorner}
                        options={CORNERS}
                        onChange={(webcamCorner) => update(patchDefaults(settings, { webcamCorner }))}
                        disabled={!settings.defaults.webcam}
                    />
                </Field>
            </Group>

            <Group title="Global shortcuts">
                {SHORTCUT_ROWS.map((row) => (
                    <Field key={row.key} label={row.label}>
                        <button
                            type="button"
                            className={"shortcut" + (recordingKey === row.key ? " shortcut--listening" : "")}
                            onClick={() => setRecordingKey(row.key)}
                            aria-label={`Change shortcut: ${row.label}`}
                        >
                            {recordingKey === row.key ? (
                                <>
                                    <span>Press keys</span>
                                    <Kbd>Esc</Kbd>
                                </>
                            ) : (
                                <Keys accel={settings.shortcuts[row.key]} />
                            )}
                        </button>
                    </Field>
                ))}
                <div className="row__help row__help--block">
                    Work anywhere, even when Y·REC is hidden. Click one and press the new keys.
                </div>
            </Group>

            <Group title="Reset">
                <Field label="All settings" help="Your saved recordings are not affected.">
                    <Button variant="danger" size="sm" onClick={doReset}>
                        Reset to defaults
                    </Button>
                </Field>
            </Group>
        </section>
    );
}
