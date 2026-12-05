import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
    createElement,
} from "react";
import { Button } from "./Button";
import { Glyph, type GlyphName } from "./Glyph";

export type ConfirmTone = "neutral" | "danger" | "success";

export interface ConfirmOptions {
    title: string;
    message?: ReactNode;
    confirmLabel?: string;
    cancelLabel?: string;
    tone?: ConfirmTone;
    icon?: GlyphName;
    destructive?: boolean;
}

interface Resolvable {
    opts: ConfirmOptions;
    resolve: (value: boolean) => void;
}

interface ConfirmCtx {
    ask: (opts: ConfirmOptions) => Promise<boolean>;
}

const Ctx = createContext<ConfirmCtx | null>(null);

export function ConfirmProvider({ children }: { children: ReactNode }) {
    const [pending, setPending] = useState<Resolvable | null>(null);
    const confirmBtnRef = useRef<HTMLButtonElement>(null);
    const cancelBtnRef = useRef<HTMLButtonElement>(null);

    const ask = useCallback(
        (opts: ConfirmOptions): Promise<boolean> =>
            new Promise((resolve) => setPending({ opts, resolve })),
        []
    );

    const resolve = useCallback(
        (value: boolean) => {
            if (pending) {
                pending.resolve(value);
                setPending(null);
            }
        },
        [pending]
    );

    useEffect(() => {
        if (!pending) return;
        // YBZ: in a destructive confirm, Cancel is the default and has focus.
        const destructive = !!pending.opts.destructive;
        (destructive ? cancelBtnRef : confirmBtnRef).current?.focus();
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                e.preventDefault();
                resolve(false);
            } else if (e.key === "Enter" && !destructive) {
                e.preventDefault();
                resolve(true);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [pending, resolve]);

    const value = useMemo(() => ({ ask }), [ask]);

    return createElement(
        Ctx.Provider,
        { value },
        children,
        pending
            ? createElement(ConfirmDialogView, {
                  key: "cd",
                  opts: pending.opts,
                  onConfirm: () => resolve(true),
                  onCancel: () => resolve(false),
                  confirmBtnRef,
                  cancelBtnRef,
              })
            : null
    );
}

export function useConfirm(): (opts: ConfirmOptions) => Promise<boolean> {
    const c = useContext(Ctx);
    if (!c) throw new Error("useConfirm outside ConfirmProvider");
    return c.ask;
}

// ---------------------------------------------------------------------------
// View
// ---------------------------------------------------------------------------
interface ViewProps {
    opts: ConfirmOptions;
    onConfirm: () => void;
    onCancel: () => void;
    confirmBtnRef: React.RefObject<HTMLButtonElement>;
    cancelBtnRef: React.RefObject<HTMLButtonElement>;
}

function ConfirmDialogView({ opts, onConfirm, onCancel, confirmBtnRef, cancelBtnRef }: ViewProps) {
    const tone: ConfirmTone = opts.tone ?? (opts.destructive ? "danger" : "neutral");
    const confirmLabel = opts.confirmLabel ?? (opts.destructive ? "Delete" : "OK");
    const cancelLabel = opts.cancelLabel ?? "Cancel";

    return (
        <div
            className="dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            aria-describedby={opts.message ? "confirm-msg" : undefined}
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) onCancel();
            }}
        >
            <div className={`dialog__card dialog__card--confirm dialog__card--${tone}`}>
                <h2 id="confirm-title" className="dialog__title dialog__title--confirm">
                    {opts.icon && tone === "danger" ? (
                        <span className="dialog__icon" aria-hidden>
                            <Glyph name={opts.icon} size={18} />
                        </span>
                    ) : null}
                    {opts.title}
                </h2>
                {opts.message ? (
                    <div id="confirm-msg" className="dialog__msg">
                        {opts.message}
                    </div>
                ) : null}
                <div className="dialog__foot">
                    <Button ref={cancelBtnRef} variant="ghost" onClick={onCancel}>
                        {cancelLabel}
                    </Button>
                    <Button
                        ref={confirmBtnRef}
                        variant={opts.destructive ? "danger" : "primary"}
                        onClick={onConfirm}
                    >
                        {confirmLabel}
                    </Button>
                </div>
            </div>
        </div>
    );
}
