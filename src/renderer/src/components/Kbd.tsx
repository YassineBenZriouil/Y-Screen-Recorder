import type { ReactNode } from "react";

const PRETTY: Record<string, string> = {
    CommandOrControl: navigator.platform.toLowerCase().includes("mac") ? "⌘" : "Ctrl",
    Command: "⌘",
    Control: "Ctrl",
    Alt: navigator.platform.toLowerCase().includes("mac") ? "⌥" : "Alt",
    Shift: "⇧",
    Escape: "Esc",
};

/** Keyboard key chip. Accelerator names are shown in their platform form. */
export function Kbd({ children }: { children: ReactNode }) {
    const label = typeof children === "string" ? (PRETTY[children] ?? children) : children;
    return <kbd className="kbd">{label}</kbd>;
}

/** An Electron accelerator ("CommandOrControl+Shift+R") as a row of key chips. */
export function Keys({ accel }: { accel: string }) {
    return (
        <span className="keys">
            {accel.split("+").map((k, i) => (
                <Kbd key={i}>{k}</Kbd>
            ))}
        </span>
    );
}
