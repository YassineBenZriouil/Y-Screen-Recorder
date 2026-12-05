import type { ReactNode } from "react";

export interface SectionHeaderProps {
    eyebrow?: string;
    title: string;
    description?: ReactNode;
    right?: ReactNode;
}

/** Screen heading: micro-label, tight headline, one muted sentence. */
export function SectionHeader({ eyebrow, title, description, right }: SectionHeaderProps) {
    return (
        <header className="head">
            <div className="head__text">
                {eyebrow ? <div className="head__eyebrow">{eyebrow}</div> : null}
                <h1 className="head__title">{title}</h1>
                {description ? <p className="head__desc">{description}</p> : null}
            </div>
            {right ? <div className="head__right">{right}</div> : null}
        </header>
    );
}
