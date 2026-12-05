import { useMemo, useState } from "react";
import { Button } from "../components/Button";
import { SourceCard } from "../components/SourceCard";
import { Segment } from "../components/Segment";
import { SectionHeader } from "../components/SectionHeader";
import { Glyph } from "../components/Glyph";
import { useSources } from "../hooks/useSources";
import { useApp } from "../state";
import type { SourceInfo } from "../types";

type Tab = "all" | "screen" | "window";

const TABS = [
    { value: "all", label: "All" },
    { value: "screen", label: "Screens" },
    { value: "window", label: "Windows" },
] as const;

export function SourceScreen() {
    const { state, dispatch, go, toast } = useApp();
    const { sources, loading, error, refresh } = useSources();
    const [tab, setTab] = useState<Tab>("all");
    const [query, setQuery] = useState("");

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return sources.filter((s) => {
            if (tab !== "all" && s.kind !== tab) return false;
            if (q && !s.name.toLowerCase().includes(q)) return false;
            return true;
        });
    }, [sources, tab, query]);

    const choose = (src: SourceInfo) => {
        dispatch({ type: "SET_SOURCE", source: src });
    };

    const proceed = () => {
        if (!state.source) {
            toast("Pick a screen or a window first.", { kind: "error" });
            return;
        }
        go("config");
    };

    return (
        <section className="screen screen--wide screen--with-foot">
            <SectionHeader
                eyebrow="Step 1 of 5"
                title="What do you want to record?"
                description="A whole screen or a single window."
            />

            <div className="toolbar">
                <Segment<Tab>
                    value={tab}
                    options={TABS}
                    onChange={setTab}
                    aria-label="Show"
                />
                <label className="search">
                    <span className="search__icon" aria-hidden>
                        <Glyph name="search" size={14} />
                    </span>
                    <input
                        type="search"
                        className="input search__input"
                        placeholder="Search"
                        aria-label="Search sources"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </label>
                <Button
                    variant="icon"
                    onClick={() => refresh()}
                    disabled={loading}
                    aria-label="Refresh sources"
                    title="Refresh sources"
                >
                    <Glyph name="reload" />
                </Button>
            </div>

            {error ? (
                <div className="notice notice--error" role="alert">
                    <Glyph name="warning" size={16} />
                    <span>{error}</span>
                </div>
            ) : null}

            {loading && filtered.length === 0 ? (
                <div className="empty empty--bare">
                    <div className="empty__text">Looking for screens and windows…</div>
                </div>
            ) : filtered.length === 0 ? (
                <div className="empty empty--bare">
                    <div className="empty__title">Nothing matches</div>
                    <div className="empty__text">Try another name, or show all sources.</div>
                </div>
            ) : (
                <div className="sources">
                    {filtered.map((s) => (
                        <SourceCard
                            key={s.id}
                            source={s}
                            selected={state.source?.id === s.id}
                            onSelect={choose}
                            onConfirm={(src) => {
                                choose(src);
                                go("config");
                            }}
                        />
                    ))}
                </div>
            )}

            <footer className="foot">
                <div className="foot__note">
                    {state.source ? (
                        <>
                            <span className="foot__label">Selected</span>
                            <span className="foot__value">{state.source.name}</span>
                        </>
                    ) : (
                        <span className="foot__label">Nothing selected</span>
                    )}
                </div>
                <div className="foot__actions">
                    <Button variant="ghost" onClick={() => go("home")}>
                        Cancel
                    </Button>
                    <Button
                        variant="primary"
                        onClick={proceed}
                        disabled={!state.source}
                        iconRight={<Glyph name="forward" size={14} />}
                    >
                        Continue
                    </Button>
                </div>
            </footer>
        </section>
    );
}
