import { useApp } from "../state";
import { Button } from "./Button";
import { Glyph, type GlyphName } from "./Glyph";

const TONE_ICON: Record<"info" | "success" | "error", GlyphName> = {
    info: "info",
    success: "check",
    error: "warning",
};

/** YBZ toast: bottom centre, chrome surface, no motion, one optional action. */
export function ToastStack() {
    const { state, dismissToast } = useApp();
    if (!state.toasts.length) return null;
    return (
        <div className="toasts" role="status" aria-live="polite">
            {state.toasts.map((t) => (
                <div
                    key={t.id}
                    className={`toast toast--${t.kind}`}
                    role={t.kind === "error" ? "alert" : undefined}
                >
                    <span className="toast__icon" aria-hidden>
                        <Glyph name={TONE_ICON[t.kind]} size={16} />
                    </span>
                    <span className="toast__text">{t.text}</span>
                    {t.action && t.actionLabel ? (
                        <Button
                            variant="quiet"
                            size="sm"
                            onClick={() => {
                                t.action?.();
                                dismissToast(t.id);
                            }}
                        >
                            {t.actionLabel}
                        </Button>
                    ) : null}
                    <Button
                        variant="icon"
                        size="sm"
                        className="toast__close"
                        aria-label="Dismiss"
                        title="Dismiss"
                        onClick={() => dismissToast(t.id)}
                    >
                        <Glyph name="close" size={14} />
                    </Button>
                </div>
            ))}
        </div>
    );
}
