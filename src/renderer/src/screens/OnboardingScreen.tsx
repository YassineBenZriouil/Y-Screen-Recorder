import { useEffect, useState } from "react";
import { Button } from "../components/Button";
import { Logo } from "../components/Logo";
import { Glyph } from "../components/Glyph";
import { Kbd } from "../components/Kbd";
import { SectionHeader } from "../components/SectionHeader";
import { Field, Group } from "../components/Field";
import { getRelaunch } from "../state";
import { useSettings } from "../hooks/useSettings";
import type { PermissionStatus, MediaPermission } from "../types";

interface Props {
  onDone: () => void;
}

interface PermRow {
  kind: MediaPermission;
  label: string;
  hint: string;
}

const ROWS: PermRow[] = [
  {
    kind: "screen",
    label: "Screen recording",
    hint: "Required to capture your screen.",
  },
  {
    kind: "microphone",
    label: "Microphone",
    hint: "Optional. For recording your voice.",
  },
  {
    kind: "camera",
    label: "Camera",
    hint: "Optional. For the webcam overlay.",
  },
];

export function OnboardingScreen({ onDone }: Props) {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [perms, setPerms] = useState<Record<MediaPermission, PermissionStatus>>(
    {
      screen: "unknown",
      microphone: "unknown",
      camera: "unknown",
    },
  );
  const { update } = useSettings();

  const isMac = navigator.platform.toLowerCase().includes("mac");

  const refresh = async () => {
    const next: Record<MediaPermission, PermissionStatus> = {
      screen: await window.yrec.permStatus("screen"),
      microphone: await window.yrec.permStatus("microphone"),
      camera: await window.yrec.permStatus("camera"),
    };
    setPerms(next);
  };

  useEffect(() => {
    void refresh();
  }, []);

  const finish = async () => {
    await update({ onboarding: "seen" });
    onDone();
  };

  const relaunch = getRelaunch();
  const screenDenied = isMac && perms.screen !== "granted";

  const STEPS = ["Permissions", "Source", "Record"];

  return (
    <section className="screen onboarding">
      <div className="onboarding__top">
        <Logo large />
        <Button variant="quiet" size="sm" onClick={finish}>
          Skip setup
        </Button>
      </div>

      <ol className="dots" aria-label="Setup progress">
        {STEPS.map((label, i) => (
          <li
            key={label}
            className={"dots__item" + (i === step ? " dots__item--on" : i < step ? " dots__item--done" : "")}
            aria-current={i === step ? "step" : undefined}
          >
            <span className="dots__bar" aria-hidden />
            <span className="dots__label">{label}</span>
          </li>
        ))}
      </ol>

      {step === 0 ? (
        <>
          <SectionHeader
            eyebrow="Step 1 of 3"
            title="Allow screen recording"
            description={
              isMac
                ? "macOS asks you to turn on each permission in System Settings."
                : "Windows and Linux ask the first time you record. You can skip this step."
            }
          />
          {isMac ? (
            <Group>
              {ROWS.map((r) => {
                const st = perms[r.kind];
                const granted = st === "granted";
                return (
                  <Field key={r.kind} label={r.label} help={r.hint}>
                    <div className="perm">
                      <span
                        className={
                          "badge" +
                          (granted ? " badge--done" : "") +
                          (!granted && r.kind === "screen" ? " badge--attention" : "")
                        }
                      >
                        {granted ? "Allowed" : st === "denied" ? "Not allowed" : "Not set"}
                      </span>
                      {!granted ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={async () => {
                            if (r.kind === "screen") {
                              await window.yrec.permOpenSettings(r.kind);
                            } else {
                              await window.yrec.permAsk(r.kind);
                            }
                            setTimeout(refresh, 400);
                          }}
                        >
                          {r.kind === "screen" ? "Open Settings" : "Allow"}
                        </Button>
                      ) : null}
                    </div>
                  </Field>
                );
              })}
            </Group>
          ) : null}
          {isMac && screenDenied && relaunch ? (
            <div className="notice">
              <Glyph name="info" size={16} />
              <span>
                macOS applies screen recording access after Y·REC restarts. Turn it on in System Settings, then
                relaunch.
              </span>
              <Button variant="ghost" size="sm" onClick={() => void relaunch()}>
                Relaunch Y·REC
              </Button>
            </div>
          ) : null}
          <div className="actions">
            {isMac ? (
              <Button variant="ghost" onClick={refresh} iconLeft={<Glyph name="reload" size={14} />}>
                Check again
              </Button>
            ) : null}
            <Button variant="primary" onClick={() => setStep(1)}>
              Continue
            </Button>
          </div>
        </>
      ) : null}

      {step === 1 ? (
        <>
          <SectionHeader
            eyebrow="Step 2 of 3"
            title="Pick what to record"
            description="Every take starts with a screen or a single window. Search finds it by name."
          />
          <div className="card steps">
            <div className="steps__row"><span className="steps__n">1</span><span>Choose a source</span></div>
            <div className="steps__row"><span className="steps__n">2</span><span>Set audio, format and overlays</span></div>
            <div className="steps__row"><span className="steps__n">3</span><span>Record, then review and save</span></div>
          </div>
          <div className="actions">
            <Button variant="ghost" onClick={() => setStep(0)} iconLeft={<Glyph name="back" size={14} />}>
              Back
            </Button>
            <Button variant="primary" onClick={() => setStep(2)}>
              Continue
            </Button>
          </div>
        </>
      ) : null}

      {step === 2 ? (
        <>
          <SectionHeader
            eyebrow="Step 3 of 3"
            title="Record from anywhere"
            description="These keys work on the Ready and Recording steps. Global shortcuts work even when Y·REC is hidden."
          />
          <Group>
            <Field label="Start"><Kbd>R</Kbd></Field>
            <Field label="Stop"><Kbd>S</Kbd></Field>
            <Field label="Pause or resume"><Kbd>P</Kbd></Field>
            <Field label="All shortcuts"><Kbd>?</Kbd></Field>
          </Group>
          <div className="actions">
            <Button variant="ghost" onClick={() => setStep(1)} iconLeft={<Glyph name="back" size={14} />}>
              Back
            </Button>
            <Button variant="primary" onClick={finish}>
              Get started
            </Button>
          </div>
        </>
      ) : null}
    </section>
  );
}
