import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { Button } from "./Button";
import { Glyph } from "./Glyph";

export interface ModalProps {
    open: boolean;
    onClose: () => void;
    children: ReactNode;
    title: string;
    subtitle?: string;
    size?: "sm" | "md";
}

/** YBZ dialog: a card over the scrim. Esc and a click on the scrim close it. */
export function Modal({ open, onClose, children, title, subtitle, size = "md" }: ModalProps) {
    const downOnScrim = useRef(false);
    const cardRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKey);
        cardRef.current?.focus();
        return () => window.removeEventListener("keydown", onKey);
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div
            className="dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            onMouseDown={(e) => (downOnScrim.current = e.target === e.currentTarget)}
            onMouseUp={(e) => {
                if (downOnScrim.current && e.target === e.currentTarget) onClose();
                downOnScrim.current = false;
            }}
        >
            <div ref={cardRef} tabIndex={-1} className={`dialog__card dialog__card--${size}`}>
                <header className="dialog__head">
                    <div>
                        <h2 id="modal-title" className="dialog__title">{title}</h2>
                        {subtitle ? <p className="dialog__sub">{subtitle}</p> : null}
                    </div>
                    <Button variant="icon" size="sm" onClick={onClose} aria-label="Close" title="Close">
                        <Glyph name="close" size={14} />
                    </Button>
                </header>
                <div className="dialog__body">{children}</div>
            </div>
        </div>
    );
}
