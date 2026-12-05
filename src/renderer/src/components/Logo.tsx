export interface LogoProps {
    /** Larger wordmark for onboarding. */
    large?: boolean;
}

/**
 * Monochrome Y·REC wordmark: a solid dot and the name in the app-title role.
 * The coloured PNG mark stays the app/tray icon; inside the UI the mark follows YBZ.
 */
export function Logo({ large }: LogoProps) {
    return (
        <span className={"logo" + (large ? " logo--large" : "")}>
            <span className="logo__dot" aria-hidden />
            <span className="logo__name">Y·REC</span>
        </span>
    );
}
