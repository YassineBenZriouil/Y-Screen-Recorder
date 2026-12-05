import { Button } from "../components/Button";
import { Glyph } from "../components/Glyph";
import { Group } from "../components/Field";
import { Keys } from "../components/Kbd";
import { Timecode } from "../components/Timecode";
import { useApp } from "../state";
import { useRecents } from "../hooks/useRecents";
import { useConfirm } from "../components/ConfirmDialog";
import type { RecentTake } from "../types";

function fmtBytes(n: number): string {
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    if (n < 1024 * 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
    return `${(n / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function fmtWhen(ms: number): string {
    const d = new Date(ms);
    const now = new Date();
    const sameDay = d.toDateString() === now.toDateString();
    const h = String(d.getHours()).padStart(2, "0");
    const m = String(d.getMinutes()).padStart(2, "0");
    if (sameDay) return `Today ${h}:${m}`;
    const y = d.getFullYear();
    const mo = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${mo}-${day} ${h}:${m}`;
}

export function HomeScreen() {
    const { state, go, toast } = useApp();
    const { recents, remove, refresh } = useRecents();
    const confirm = useConfirm();

    const startNew = () => go("source");

    const openTake = async (t: RecentTake) => {
        const exists = await window.yrec.fileExists(t.filePath);
        if (!exists) {
            toast("The file is no longer on disk. Removed it from the list.", { kind: "error" });
            await remove(t.id, false);
            return;
        }
        const res = await window.yrec.openFile(t.filePath);
        if (!res.ok) toast(`Could not open: ${res.error}`, { kind: "error" });
    };

    const revealTake = async (t: RecentTake) => {
        const exists = await window.yrec.fileExists(t.filePath);
        if (!exists) {
            toast("The file is no longer on disk. Removed it from the list.", { kind: "error" });
            await remove(t.id, false);
            return;
        }
        await window.yrec.revealInFolder(t.filePath);
    };

    const copyPath = async (t: RecentTake) => {
        await window.yrec.copyText(t.filePath);
        toast("Copied the file path.", { kind: "success" });
    };

    const removeTake = async (t: RecentTake) => {
        const alsoDelete = await confirm({
            title: "Remove this take from the list?",
            message:
                "Choose whether to also delete the file on disk. Removing only from the list keeps the file.",
            confirmLabel: "Remove & delete file",
            cancelLabel: "Remove from list",
            destructive: true,
            icon: "trash",
        });
        // Confirm result: true = destructive path (delete file); false = keep file
        await remove(t.id, alsoDelete);
        toast(alsoDelete ? "File deleted." : "Removed from list.");
    };

    const recordAccel = state.settings?.shortcuts.record;

    return (
        <section className="screen screen--home">
            <header className="hero">
                <div className="head__eyebrow">Screen recorder</div>
                <h1 className="hero__title">Record your screen.</h1>
                <p className="head__desc">
                    Pick a screen or a window, set it up, record. Everything stays on this computer.
                </p>
                <div className="hero__actions">
                    <Button
                        variant="primary"
                        size="lg"
                        onClick={startNew}
                        iconLeft={<Glyph name="record" />}
                    >
                        New recording
                    </Button>
                    {recordAccel ? (
                        <span className="hint">
                            <Keys accel={recordAccel} /> from anywhere
                        </span>
                    ) : null}
                </div>
            </header>

            <Group
                title="Recent"
                aside={
                    recents.length > 0 ? (
                        <Button
                            variant="quiet"
                            size="sm"
                            onClick={() => refresh()}
                            iconLeft={<Glyph name="reload" size={14} />}
                        >
                            Refresh
                        </Button>
                    ) : null
                }
            >
                {recents.length === 0 ? (
                    <div className="empty">
                        <div className="empty__title">No recordings yet</div>
                        <p className="empty__text">Saved takes show up here.</p>
                    </div>
                ) : (
                    <ul className="takes">
                        {recents.map((t) => (
                            <li key={t.id} className="take">
                                <button
                                    type="button"
                                    className="take__open"
                                    onClick={() => openTake(t)}
                                    title="Open in the default player"
                                >
                                    <span className="take__thumb">
                                        {t.thumbnail ? (
                                            <img src={t.thumbnail} alt="" />
                                        ) : (
                                            <Glyph name="play" size={16} />
                                        )}
                                    </span>
                                    <span className="take__text">
                                        <span className="take__title">{t.sourceName}</span>
                                        <span className="take__meta">
                                            {fmtWhen(t.savedAt)}
                                            <span className="sep" aria-hidden>·</span>
                                            <Timecode ms={t.durationMs} variant="static" size="sm" />
                                            <span className="sep" aria-hidden>·</span>
                                            {fmtBytes(t.sizeBytes)}
                                            <span className="sep" aria-hidden>·</span>
                                            {t.codec.toUpperCase()}
                                        </span>
                                    </span>
                                </button>
                                <span className="take__actions">
                                    <Button
                                        variant="icon"
                                        size="sm"
                                        onClick={() => revealTake(t)}
                                        aria-label="Show in folder"
                                        title="Show in folder"
                                    >
                                        <Glyph name="reveal" size={14} />
                                    </Button>
                                    <Button
                                        variant="icon"
                                        size="sm"
                                        onClick={() => copyPath(t)}
                                        aria-label="Copy file path"
                                        title="Copy file path"
                                    >
                                        <Glyph name="copy" size={14} />
                                    </Button>
                                    <Button
                                        variant="icon"
                                        size="sm"
                                        onClick={() => removeTake(t)}
                                        aria-label="Remove"
                                        title="Remove"
                                    >
                                        <Glyph name="trash" size={14} />
                                    </Button>
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </Group>
        </section>
    );
}
