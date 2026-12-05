import type { ReactNode } from "react";
import { Logo } from "./Logo";
import { Button } from "./Button";
import { Glyph } from "./Glyph";
import type { Step } from "../types";

export type FlowStep = "source" | "config" | "ready" | "recording" | "review";

const FLOW: { key: FlowStep; label: string }[] = [
    { key: "source", label: "Source" },
    { key: "config", label: "Set up" },
    { key: "ready", label: "Ready" },
    { key: "recording", label: "Record" },
    { key: "review", label: "Review" },
];

function flowIndex(step: Step): number {
    if (step === "countdown" || step === "paused") return 3;
    return FLOW.findIndex((n) => n.key === step);
}

export interface LayoutProps {
    step: Step;
    onJump?: (step: FlowStep) => void;
    reachable?: Partial<Record<FlowStep, boolean>>;
    onSettings?: () => void;
    onHelp?: () => void;
    onHome?: () => void;
    children: ReactNode;
    /** Hide the step progress (home, settings, capture). */
    hideStepper?: boolean;
    /** No top bar at all (onboarding). */
    hideChrome?: boolean;
    /** Lock navigation while a take is running. */
    locked?: boolean;
}

/**
 * The whole app chrome: one light top bar (wordmark, step progress, help, settings)
 * over a single centred column. Deliberately no sidebar and no dashboard grid.
 */
export function Layout({
    step,
    onJump,
    reachable,
    onSettings,
    onHelp,
    onHome,
    children,
    hideStepper,
    hideChrome,
    locked,
}: LayoutProps) {
    const idx = flowIndex(step);
    return (
        <div className={"shell" + (hideChrome ? " shell--bare" : "")} data-step={step}>
            {!hideChrome ? (
                <header className="topbar">
                    <button
                        type="button"
                        className="topbar__brand"
                        onClick={onHome}
                        disabled={locked}
                        title="Recordings"
                        aria-label="Y·REC, go to recordings"
                    >
                        <Logo />
                    </button>

                    {!hideStepper && idx >= 0 ? (
                        <nav className="flow" aria-label="Steps">
                            <span className="flow__count">
                                {idx + 1} / {FLOW.length}
                            </span>
                            <ol className="flow__list">
                                {FLOW.map((n, i) => {
                                    const done = i < idx;
                                    const active = i === idx;
                                    const canJump =
                                        !locked && !!reachable?.[n.key] && !!onJump && done;
                                    return (
                                        <li key={n.key} className="flow__item">
                                            {i > 0 ? <span className="flow__sep" aria-hidden /> : null}
                                            <button
                                                type="button"
                                                className={
                                                    "flow__step" +
                                                    (active ? " flow__step--active" : "") +
                                                    (done ? " flow__step--done" : "")
                                                }
                                                onClick={() => canJump && onJump?.(n.key)}
                                                disabled={!canJump}
                                                aria-current={active ? "step" : undefined}
                                            >
                                                {n.label}
                                            </button>
                                        </li>
                                    );
                                })}
                            </ol>
                        </nav>
                    ) : (
                        <span />
                    )}

                    <div className="topbar__actions">
                        {onHelp ? (
                            <Button
                                variant="icon"
                                onClick={onHelp}
                                aria-label="Keyboard shortcuts"
                                title="Keyboard shortcuts (?)"
                            >
                                <Glyph name="help" />
                            </Button>
                        ) : null}
                        {onSettings ? (
                            <Button
                                variant="icon"
                                onClick={onSettings}
                                disabled={locked}
                                aria-label="Settings"
                                title="Settings"
                            >
                                <Glyph name="settings" />
                            </Button>
                        ) : null}
                    </div>
                </header>
            ) : null}
            <main className="content">{children}</main>
        </div>
    );
}
