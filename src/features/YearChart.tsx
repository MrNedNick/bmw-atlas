import { useState } from "react";
import type { Generation } from "../domain/catalog";
import { t, type Locale } from "../i18n";

export function yearCounts(
  generations: Generation[],
  first: number,
  last: number,
) {
  const changes = new Array<number>(last - first + 2).fill(0);
  for (const { start, end } of generations) {
    const from = Math.max(first, start);
    const to = Math.min(last, end ?? last);
    if (to < from) continue;
    changes[from - first]++;
    changes[to - first + 1]--;
  }
  let count = 0;
  return changes.slice(0, -1).map((delta, i) => {
    count += delta;
    return { year: first + i, count };
  });
}

export function YearChart({
  generations,
  first,
  last,
  year,
  onChange,
  language,
}: {
  generations: Generation[];
  first: number;
  last: number;
  year: string;
  onChange: (year: string) => void;
  language: Locale;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const bars = yearCounts(generations, first, last);
  const peak = Math.max(1, ...bars.map((bar) => bar.count));
  const selected = bars.find((bar) => String(bar.year) === year);
  const preview = hover === null ? null : bars[hover];
  const title = t(language, "chart.title");
  const all = t(language, "chart.all");
  return (
    <div className="year-chart">
      <div className="year-title">
        <label htmlFor="year-choice">{title}</label>
        <select
          id="year-choice"
          value={year}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="">{all}</option>
          {bars.map((bar) => (
            <option key={bar.year} value={bar.year}>
              {bar.year} · {bar.count}
            </option>
          ))}
        </select>
      </div>
      <div className="year-plot">
        <div className="year-bars" aria-hidden="true">
          {bars.map((bar) => (
            <i
              key={bar.year}
              className={selected === bar ? "current" : ""}
              style={{
                height: bar.count ? 8 + (92 * bar.count) / peak + "%" : "2px",
                opacity: !bar.count
                  ? 0.22
                  : bar === preview || bar === selected
                    ? 1
                    : 0.65,
              }}
            />
          ))}
        </div>
        <input
          type="range"
          onPointerMove={(event) => {
            const { left, width } = event.currentTarget.getBoundingClientRect();
            const fraction = (event.clientX - left - 7) / (width - 14);
            setHover(
              Math.round(Math.min(1, Math.max(0, fraction)) * (last - first)),
            );
          }}
          onPointerLeave={() => setHover(null)}
          onPointerUp={(event) => {
            if (event.pointerType === "touch") setHover(null);
          }}
          min={first}
          max={last}
          step="1"
          value={year || last}
          aria-label={title}
          aria-valuetext={
            selected ? selected.year + " · " + selected.count : all
          }
          onChange={(event) => onChange(event.target.value)}
          onClick={(event) => {
            if (!year) onChange(event.currentTarget.value);
          }}
        />
        {preview && (
          <span
            className="year-tip"
            aria-hidden="true"
            style={{
              left:
                "clamp(44px, " +
                (hover! / Math.max(1, last - first)) * 100 +
                "%, 100% - 44px)",
            }}
          >
            {preview.year} · {preview.count}
          </span>
        )}
        <div className="year-axis" aria-hidden="true">
          {[
            first,
            ...bars
              .map((b) => b.year)
              .filter((y) => y % 20 === 0 && y - first > 8 && last - y > 8),
            last,
          ].map((y) => (
            <span
              key={y}
              style={{
                left: ((y - first) / Math.max(1, last - first)) * 100 + "%",
              }}
            >
              {y}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
