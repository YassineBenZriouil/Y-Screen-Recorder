import type { ReactNode } from "react";

export interface FieldProps {
    label: string;
    help?: ReactNode;
    children: ReactNode;
    /** Dims the row (YBZ dependent-row rule) without hiding it. */
    dimmed?: boolean;
    /** Stack the control under the label (wide controls such as text fields). */
    stacked?: boolean;
}

/**
 * A YBZ settings row: uppercase micro-label left, control right,
 * help text under the row, hairline divider below. Rows stack under 560px.
 */
export function Field({ label, help, children, dimmed, stacked }: FieldProps) {
    return (
        <div
            className={
                "row" + (dimmed ? " row--dimmed" : "") + (stacked ? " row--stacked" : "")
            }
        >
            <div className="row__main">
                <div className="row__label">{label}</div>
                <div className="row__control">{children}</div>
            </div>
            {help ? <div className="row__help">{help}</div> : null}
        </div>
    );
}

/** A card that groups rows under an optional micro-label title. */
export function Group({
    title,
    children,
    aside,
}: {
    title?: string;
    children: ReactNode;
    aside?: ReactNode;
}) {
    return (
        <section className="group">
            {title || aside ? (
                <div className="group__head">
                    {title ? <h2 className="group__title">{title}</h2> : <span />}
                    {aside}
                </div>
            ) : null}
            <div className="card card--rows">{children}</div>
        </section>
    );
}
