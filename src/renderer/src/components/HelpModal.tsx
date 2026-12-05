import { Modal } from "./Modal";
import { Kbd, Keys } from "./Kbd";
import type { Shortcuts } from "../types";

interface Row {
    label: string;
    keys?: string[];
    accel?: string;
}

interface Props {
    open: boolean;
    onClose: () => void;
    globalShortcuts?: Shortcuts;
}

function Rows({ rows }: { rows: Row[] }) {
    return (
        <ul className="keylist">
            {rows.map((r) => (
                <li key={r.label} className="keylist__row">
                    <span>{r.label}</span>
                    {r.accel ? (
                        <Keys accel={r.accel} />
                    ) : (
                        <span className="keys">
                            {r.keys?.map((k, i) => <Kbd key={i}>{k}</Kbd>)}
                        </span>
                    )}
                </li>
            ))}
        </ul>
    );
}

export function HelpModal({ open, onClose, globalShortcuts }: Props) {
    const inApp: Row[] = [
        { label: "Start recording (Ready step)", keys: ["R"] },
        { label: "Stop recording", keys: ["S"] },
        { label: "Pause or resume", keys: ["P"] },
        { label: "Close a dialog or go back", keys: ["Esc"] },
        { label: "Confirm a dialog", keys: ["Enter"] },
        { label: "Open this list", keys: ["?"] },
    ];

    const global: Row[] = globalShortcuts
        ? [
              { label: "Start or stop", accel: globalShortcuts.record },
              { label: "Stop", accel: globalShortcuts.stop },
              { label: "Pause or resume", accel: globalShortcuts.pause },
              { label: "Discard the take", accel: globalShortcuts.discard },
          ]
        : [];

    return (
        <Modal
            open={open}
            onClose={onClose}
            title="Keyboard shortcuts"
            subtitle="Global shortcuts work even when Y·REC is hidden."
        >
            <section className="dialog__section">
                <h3 className="group__title">In Y·REC</h3>
                <Rows rows={inApp} />
            </section>
            {global.length > 0 ? (
                <section className="dialog__section">
                    <h3 className="group__title">Anywhere</h3>
                    <Rows rows={global} />
                </section>
            ) : null}
        </Modal>
    );
}
