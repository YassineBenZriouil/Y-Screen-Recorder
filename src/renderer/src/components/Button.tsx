import type { ButtonHTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";

/**
 * YBZ buttons.
 * - primary: the one strongest neutral per context (white in dark, near-black in light).
 * - ghost:   secondary actions, 1px input-edge outline.
 * - danger:  destructive actions, outlined in error red, never filled.
 * - icon:    28-32px bordered icon-only control; always pass aria-label + title.
 * - quiet:   borderless text action (toast actions, inline links).
 */
export type ButtonVariant = "primary" | "ghost" | "danger" | "icon" | "quiet";

export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    fullWidth?: boolean;
    iconLeft?: ReactNode;
    iconRight?: ReactNode;
    loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
    {
        variant = "ghost",
        size = "md",
        fullWidth,
        iconLeft,
        iconRight,
        loading,
        children,
        className = "",
        disabled,
        type = "button",
        ...rest
    },
    ref
) {
    const classes = [
        "btn",
        `btn--${variant}`,
        `btn--${size}`,
        fullWidth ? "btn--full" : "",
        className,
    ]
        .filter(Boolean)
        .join(" ");

    return (
        <button
            ref={ref}
            type={type}
            className={classes}
            disabled={disabled || loading}
            aria-busy={loading || undefined}
            {...rest}
        >
            {iconLeft ? <span className="btn__icon" aria-hidden>{iconLeft}</span> : null}
            {children !== undefined && children !== null ? (
                <span className="btn__label">{children}</span>
            ) : null}
            {iconRight ? <span className="btn__icon" aria-hidden>{iconRight}</span> : null}
        </button>
    );
});
