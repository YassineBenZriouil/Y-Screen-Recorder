/**
 * Outline icons on the 24 grid, 1.75px stroke, round caps and joins,
 * `currentColor` only (YBZ iconography). Decorative by default.
 */
export type GlyphName =
    | "record"
    | "stop"
    | "pause"
    | "play"
    | "trash"
    | "back"
    | "forward"
    | "check"
    | "reload"
    | "save"
    | "reveal"
    | "settings"
    | "help"
    | "close"
    | "copy"
    | "download"
    | "search"
    | "screen"
    | "window"
    | "warning"
    | "info";

export function Glyph({ name, size = 16 }: { name: GlyphName; size?: number }) {
    const common = {
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.75,
        strokeLinecap: "round" as const,
        strokeLinejoin: "round" as const,
        "aria-hidden": true,
        focusable: false,
    };
    switch (name) {
        case "record":
            // The one solid mark: a recorder's record dot reads as a symbol, not decoration.
            return (
                <svg {...common}>
                    <circle cx="12" cy="12" r="5.5" fill="currentColor" stroke="none" />
                </svg>
            );
        case "stop":
            return (
                <svg {...common}>
                    <rect x="6.5" y="6.5" width="11" height="11" rx="2" />
                </svg>
            );
        case "pause":
            return (
                <svg {...common}>
                    <path d="M9 6v12M15 6v12" />
                </svg>
            );
        case "play":
            return (
                <svg {...common}>
                    <path d="M8 5.5v13l10-6.5z" />
                </svg>
            );
        case "trash":
            return (
                <svg {...common}>
                    <path d="M4 7h16M10 11v6M14 11v6" />
                    <path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12" />
                    <path d="M9 7V4h6v3" />
                </svg>
            );
        case "back":
            return (
                <svg {...common}>
                    <path d="M15 6l-6 6 6 6" />
                </svg>
            );
        case "forward":
            return (
                <svg {...common}>
                    <path d="M9 6l6 6-6 6" />
                </svg>
            );
        case "check":
            return (
                <svg {...common}>
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
            );
        case "reload":
            return (
                <svg {...common}>
                    <path d="M20 12a8 8 0 1 1-2.6-5.9" />
                    <path d="M20 4v5h-5" />
                </svg>
            );
        case "save":
            return (
                <svg {...common}>
                    <path d="M5 4h11l3 3v13H5z" />
                    <path d="M8 4v5h7V4M8 20v-6h8v6" />
                </svg>
            );
        case "reveal":
            return (
                <svg {...common}>
                    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                </svg>
            );
        case "settings":
            return (
                <svg {...common}>
                    <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
                    <circle cx="16" cy="7" r="2" />
                    <circle cx="10" cy="17" r="2" />
                </svg>
            );
        case "help":
            return (
                <svg {...common}>
                    <circle cx="12" cy="12" r="9" />
                    <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7" />
                    <path d="M12 17h.01" />
                </svg>
            );
        case "close":
            return (
                <svg {...common}>
                    <path d="M6 6l12 12M18 6L6 18" />
                </svg>
            );
        case "copy":
            return (
                <svg {...common}>
                    <rect x="8" y="8" width="12" height="12" rx="2" />
                    <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
                </svg>
            );
        case "download":
            return (
                <svg {...common}>
                    <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
                </svg>
            );
        case "search":
            return (
                <svg {...common}>
                    <circle cx="11" cy="11" r="6.5" />
                    <path d="M20 20l-4.2-4.2" />
                </svg>
            );
        case "screen":
            return (
                <svg {...common}>
                    <rect x="3" y="4.5" width="18" height="12" rx="2" />
                    <path d="M9 20h6M12 16.5V20" />
                </svg>
            );
        case "window":
            return (
                <svg {...common}>
                    <rect x="3.5" y="5" width="17" height="14" rx="2" />
                    <path d="M3.5 9h17" />
                </svg>
            );
        case "warning":
            return (
                <svg {...common}>
                    <path d="M12 4l9 16H3z" />
                    <path d="M12 10v4M12 17h.01" />
                </svg>
            );
        case "info":
            return (
                <svg {...common}>
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 11v5M12 8h.01" />
                </svg>
            );
    }
}
