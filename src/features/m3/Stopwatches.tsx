import { Play, RotateCcw } from "lucide-react";
import { useState, useEffect } from "react";
import { type Locale, t } from "../../i18n";
import { type Chapter, best, value } from "./chapters";

export function Stopwatches({
  left,
  right,
  language: l,
}: {
  left: Chapter;
  right: Chapter;
  language: Locale;
}) {
  const limit = Math.max(best(left, "sprint"), best(right, "sprint"));
  const [elapsed, setElapsed] = useState<number | null>(null);
  const running = elapsed !== null && elapsed < limit;
  useEffect(() => {
    if (!running) return;
    const start = performance.now();
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      const ticks = Math.floor((performance.now() - start) / 100);
      setElapsed(motion.matches ? limit : Math.min(ticks, limit));
    }, 40);
    return () => window.clearInterval(timer);
  }, [running, limit]);
  const action = running
    ? "m3.reset"
    : elapsed === null
      ? "m3.run"
      : "m3.replay";
  return (
    <section className="m3-timers" aria-labelledby="m3-clocks">
      <div>
        <h3 id="m3-clocks">
          {t(l, "m3.timers")} · {t(l, "m3.sprint")}
        </h3>
        <p>{t(l, "m3.timing")}</p>
        <button
          onClick={() =>
            setElapsed(
              running
                ? null
                : matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? limit
                  : 0,
            )
          }
        >
          {elapsed === null ? <Play size={16} /> : <RotateCcw size={16} />}
          {t(l, action)}
        </button>
      </div>
      {[left, right].map((c) => {
        const target = best(c, "sprint");
        const ticks = Math.min(target, elapsed ?? 0);
        return (
          <div key={c.id} className="m3-dial">
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="60" r="55" pathLength="100" />
              <circle
                cx="60"
                cy="60"
                r="55"
                pathLength="100"
                strokeDasharray="100"
                strokeDashoffset={100 * (1 - ticks / target)}
              />
            </svg>
            <b>{c.code}</b>
            <span>
              {value(ticks, "sprint", l)} {t(l, "m3.unit.sprint")}
            </span>
          </div>
        );
      })}
    </section>
  );
}
