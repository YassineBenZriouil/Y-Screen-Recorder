import { useEffect, useState, useRef } from "react";

export type TimecodeVariant = "idle" | "live" | "paused" | "static";

export interface TimecodeProps {
    ms: number;
    variant?: TimecodeVariant;
    size?: "sm" | "md" | "lg" | "xl";
    showBlink?: boolean;
}

export function formatTimecode(ms: number): {
    h: string;
    m: string;
    s: string;
    ms: string;
} {
    const clamped = Math.max(0, Math.floor(ms));
    const totalS = Math.floor(clamped / 1000);
    return {
        h: String(Math.floor(totalS / 3600)).padStart(2, "0"),
        m: String(Math.floor((totalS % 3600) / 60)).padStart(2, "0"),
        s: String(totalS % 60).padStart(2, "0"),
        ms: "." + String(clamped % 1000).padStart(3, "0"),
    };
}

export function Timecode({
    ms,
    variant = "idle",
    size = "lg",
    showBlink = false,
}: TimecodeProps) {
    const parts = formatTimecode(ms);
    // showBlink is accepted for API compatibility; YBZ keeps the separators still.
    void showBlink;
    const hideHours = size === "sm" && parts.h === "00";
    return (
        <span className={`tc tc--${variant} tc--${size}`} role="timer" aria-live="off">
            {hideHours ? null : (
                <>
                    {parts.h}
                    <span className="tc__sep">:</span>
                </>
            )}
            {parts.m}
            <span className="tc__sep">:</span>
            {parts.s}
            {size === "sm" ? null : <span className="tc__ms">{parts.ms}</span>}
        </span>
    );
}

export interface LiveTimecodeProps {
    startedAt: number | null;
    accumulatedMs: number;
    running: boolean;
    variant?: TimecodeVariant;
    size?: "sm" | "md" | "lg" | "xl";
    showBlink?: boolean;
}

export function LiveTimecode({
    startedAt,
    accumulatedMs,
    running,
    ...rest
}: LiveTimecodeProps) {
    const [ms, setMs] = useState(accumulatedMs);
    const raf = useRef<number | null>(null);

    useEffect(() => {
        if (!running || startedAt === null) {
            setMs(accumulatedMs);
            return;
        }
        const tick = () => {
            setMs(accumulatedMs + (Date.now() - startedAt));
            raf.current = requestAnimationFrame(tick);
        };
        raf.current = requestAnimationFrame(tick);
        return () => {
            if (raf.current !== null) cancelAnimationFrame(raf.current);
        };
    }, [running, startedAt, accumulatedMs]);

    return <Timecode ms={ms} {...rest} />;
}
