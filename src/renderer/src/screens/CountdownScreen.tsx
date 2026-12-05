import { useEffect, useRef, useState } from "react";
import { Button } from "../components/Button";
import { Kbd } from "../components/Kbd";
import { useHotkeys } from "../hooks/useHotkeys";

interface Props {
  from: number;
  onDone: () => void;
  onCancel: () => void;
}

export function CountdownScreen({ from, onDone, onCancel }: Props) {
  const [n, setN] = useState(from);
  const timerRef = useRef<number | null>(null);

  useHotkeys({ Escape: onCancel });

  useEffect(() => {
    if (from <= 0) {
      onDone();
      return;
    }
    setN(from);
    const step = () => {
      setN((prev) => {
        if (prev <= 1) {
          onDone();
          return 0;
        }
        timerRef.current = window.setTimeout(step, 1000);
        return prev - 1;
      });
    };
    timerRef.current = window.setTimeout(step, 1000);
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from]);

  return (
    <section className="screen screen--center countdown">
      <div className="head__eyebrow">Recording starts in</div>
      <div className="countdown__num" aria-live="assertive">
        {n}
      </div>
      <div className="countdown__track" aria-hidden>
        {Array.from({ length: from }, (_, i) => (
          <span
            key={i}
            className={"countdown__tick" + (i < from - n ? " countdown__tick--done" : "")}
          />
        ))}
      </div>
      <Button variant="ghost" onClick={onCancel}>
        Cancel <Kbd>Esc</Kbd>
      </Button>
    </section>
  );
}
