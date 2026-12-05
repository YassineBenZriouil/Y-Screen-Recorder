import type { SourceInfo } from "../types";
import { Glyph } from "./Glyph";

export interface SourceCardProps {
    source: SourceInfo;
    selected?: boolean;
    onSelect: (source: SourceInfo) => void;
    onConfirm?: (source: SourceInfo) => void;
}

export function SourceCard({ source, selected, onSelect, onConfirm }: SourceCardProps) {
    return (
        <button
            type="button"
            className={"source" + (selected ? " source--on" : "")}
            onClick={() => onSelect(source)}
            onDoubleClick={() => onConfirm?.(source)}
            aria-pressed={selected}
        >
            <span className="source__thumb">
                <img src={source.thumbnail} alt="" draggable={false} />
            </span>
            <span className="source__meta">
                {source.appIcon ? (
                    <img className="source__icon" src={source.appIcon} alt="" />
                ) : (
                    <span className="source__kind" aria-hidden>
                        <Glyph name={source.kind === "screen" ? "screen" : "window"} size={14} />
                    </span>
                )}
                <span className="source__name" title={source.name}>
                    {source.name}
                </span>
                {selected ? (
                    <span className="source__check" aria-hidden>
                        <Glyph name="check" size={14} />
                    </span>
                ) : null}
            </span>
        </button>
    );
}
