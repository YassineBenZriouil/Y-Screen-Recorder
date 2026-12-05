import { useRef, type KeyboardEvent } from "react";

export interface SegmentOption<T extends string> {
    value: T;
    label: string;
    hint?: string;
}

export interface SegmentProps<T extends string> {
    value: T;
    options: readonly SegmentOption<T>[];
    onChange: (value: T) => void;
    "aria-label"?: string;
    disabled?: boolean;
    /** Options share the full width equally (mode switch) instead of sizing to content. */
    full?: boolean;
}

/**
 * YBZ segmented control: recessed track, the chosen option on a grey pill.
 * Also used for every on/off setting (the system has no switch).
 * Arrow keys move the selection.
 */
export function Segment<T extends string>({
    value,
    options,
    onChange,
    "aria-label": ariaLabel,
    disabled,
    full,
}: SegmentProps<T>) {
    const ref = useRef<HTMLDivElement>(null);

    const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        const i = options.findIndex((o) => o.value === value);
        const next =
            options[(i + (e.key === "ArrowRight" ? 1 : -1) + options.length) % options.length];
        onChange(next.value);
        const btns = ref.current?.querySelectorAll<HTMLButtonElement>("button");
        btns?.[options.indexOf(next)]?.focus();
    };

    return (
        <div
            ref={ref}
            className={"seg" + (full ? " seg--full" : "") + (disabled ? " seg--disabled" : "")}
            role="radiogroup"
            aria-label={ariaLabel}
            aria-disabled={disabled || undefined}
            onKeyDown={onKey}
        >
            {options.map((opt) => {
                const active = opt.value === value;
                return (
                    <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        tabIndex={active ? 0 : -1}
                        disabled={disabled}
                        className={"seg__btn" + (active ? " seg__btn--on" : "")}
                        onClick={() => onChange(opt.value)}
                        title={opt.hint}
                    >
                        {opt.label}
                    </button>
                );
            })}
        </div>
    );
}

const ON_OFF = [
    { value: "off", label: "Off" },
    { value: "on", label: "On" },
] as const;

/** On | Off toggle as a two-option segmented control (YBZ toggle). */
export function OnOff({
    value,
    onChange,
    disabled,
    "aria-label": ariaLabel,
}: {
    value: boolean;
    onChange: (next: boolean) => void;
    disabled?: boolean;
    "aria-label"?: string;
}) {
    return (
        <Segment<"on" | "off">
            value={value ? "on" : "off"}
            options={ON_OFF}
            onChange={(v) => onChange(v === "on")}
            disabled={disabled}
            aria-label={ariaLabel}
        />
    );
}
