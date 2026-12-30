import { Link2, ArrowLeftRight, ArrowUp, ArrowUpRight } from "lucide-react";
import { useState, useEffect } from "react";
import { t, type Locale } from "../../i18n";
import { VehicleImage } from "../media/VehicleImage";
import {
  best,
  chapters,
  details,
  metrics,
  reference,
  value,
  years,
  type Chapter,
  type Detail,
  type Metric,
} from "./chapters";
import { Stopwatches } from "./Stopwatches";
import { jump } from "./jump";

function Design({
  language: l,
  chapter: c,
  detail,
  side,
  onChange,
}: {
  language: Locale;
  chapter: Chapter;
  detail: Detail;
  side: "left" | "right";
  onChange: (id: string) => void;
}) {
  const credit = c.generation.photo?.reference;
  const [x, y] = detail === "body" ? [50, 50] : c[detail];
  return (
    <div className={"m3-side m3-" + side}>
      <select
        value={c.id}
        aria-label={t(l, `m3.${side}`)}
        onChange={(e) => onChange(e.target.value)}
      >
        {chapters.map((o) => (
          <option key={o.id} value={o.id}>
            {o.code} · {o.generation.start}
          </option>
        ))}
      </select>
      <div className="m3-crop">
        <div
          key={c.key}
          style={{
            transform: `scale(${detail === "body" ? 1 : detail === "lights" ? 3.6 : 2.9}) translate(${50 - x}%, ${50 - y}%)`,
          }}
        >
          <VehicleImage
            loading="lazy"
            photo={c.generation.photo!}
            alt={"BMW M3 " + c.code}
          />
        </div>
      </div>
      <div className="m3-caption">
        <strong>{c.generation.code}</strong> <span>{years(c, l)}</span>
        <p key={detail + c.id}>{t(l, `m3.${c.key}.${detail}`)}</p>
        {credit && (
          <a href={credit.page} target="_blank" rel="noreferrer">
            {credit.publisher} <ArrowUpRight size={14} />
          </a>
        )}
      </div>
    </div>
  );
}

function Range({
  chapter,
  metric: m,
  language: l,
}: {
  chapter: Chapter;
  metric: Metric;
  language: Locale;
}) {
  const [lo, hi] = chapter[m];
  const max = Math.max(...chapters.map((c) => c[m][1]));
  return (
    <div className="m3-range">
      {value(lo, m, l)}–{value(hi, m, l)}
      <div>
        <i style={{ width: (hi / max) * 100 + "%" }} />
        <b
          style={{
            left: (lo / max) * 100 + "%",
            width: ((hi - lo) / max) * 100 + "%",
          }}
        />
      </div>
    </div>
  );
}

function Share({ language: l, query }: { language: Locale; query: string }) {
  const [status, setStatus] = useState<"ready" | "copied" | "manual">("ready");
  useEffect(() => {
    if (status !== "copied") return;
    const timer = window.setTimeout(() => setStatus("ready"), 2500);
    return () => window.clearTimeout(timer);
  }, [status]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(new URL(query, location.href).href);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  }
  return (
    <div className="m3-share">
      <button onClick={copy} aria-live="polite">
        <Link2 size={17} />
        {t(l, status === "copied" ? "m3.copied" : "m3.copy")}
      </button>
      {status === "manual" && (
        <input
          autoFocus
          readOnly
          aria-label={t(l, "m3.copy")}
          value={new URL(query, location.href).href}
          onFocus={(e) => e.target.select()}
        />
      )}
    </div>
  );
}

export function Comparison({
  language: l,
  left,
  right,
  onChange,
}: {
  language: Locale;
  left: Chapter;
  right: Chapter;
  onChange: (id: string, against: string) => void;
}) {
  const [detail, setDetail] = useState<Detail>(
    () =>
      details.find(
        (d) => typeof location !== "undefined" && location.hash === "#m3-" + d,
      ) ?? "body",
  );
  useEffect(() => {
    if (details.some((d) => location.hash === "#m3-" + d)) {
      document
        .getElementById("m3-compare")
        ?.scrollIntoView({ behavior: "instant" });
    }
  }, []);
  const query = `?view=m3&generation=${left.id}&against=${right.id}#m3-${detail}`;
  const swap = () => onChange(right.id, left.id);
  return (
    <section id="m3-compare" tabIndex={-1} aria-labelledby="m3-side-title">
      <div className="m3-heading">
        <h2 id="m3-side-title">{t(l, "m3.side")}</h2>
        <div className="m3-tabs" role="group" aria-label={t(l, "m3.detail")}>
          {details.map((d) => (
            <button
              key={d}
              aria-pressed={d === detail}
              onClick={() => setDetail(d)}
            >
              {t(l, `m3.${d}`)}
            </button>
          ))}
        </div>
      </div>
      <div className="m3-pair">
        <Design
          language={l}
          chapter={left}
          side="left"
          detail={detail}
          onChange={(id) => (id === right.id ? swap() : onChange(id, right.id))}
        />
        <button className="m3-swap" onClick={swap} aria-label={t(l, "m3.swap")}>
          <ArrowLeftRight size={18} />
        </button>
        <Design
          language={l}
          chapter={right}
          side="right"
          detail={detail}
          onChange={(id) => (id === left.id ? swap() : onChange(left.id, id))}
        />
      </div>
      <Share key={query} language={l} query={query} />
      <div className="m3-data" aria-live="polite">
        <div className="m3-row">
          <strong>
            {left.code} · {left.motor}
          </strong>
          <h3>{t(l, "m3.specs")}</h3>
          <strong>
            {right.code} · {right.motor}
          </strong>
        </div>
        {metrics.map((m) => {
          const delta = best(right, m) - best(left, m);
          return (
            <div className="m3-row" key={m}>
              <Range chapter={left} metric={m} language={l} />
              <div>
                {t(l, `m3.${m}`)}
                <b>
                  {delta > 0 ? "+" : delta < 0 ? "−" : ""}
                  {value(Math.abs(delta), m, l)} {t(l, `m3.unit.${m}`)}
                </b>
              </div>
              <Range chapter={right} metric={m} language={l} />
            </div>
          );
        })}
      </div>
      <p className="m3-note">{t(l, "m3.delta")}</p>
      <Stopwatches
        key={left.id + right.id}
        left={left}
        right={right}
        language={l}
      />
    </section>
  );
}

export function EvolutionChart({
  language: l,
  active,
  onSelect,
}: {
  language: Locale;
  active: Chapter;
  onSelect: (chapter: Chapter) => void;
}) {
  const [metric, setMetric] = useState<Metric>("power");
  const max = Math.max(...chapters.map((c) => best(c, metric)));
  return (
    <section className="m3-history" aria-labelledby="m3-chart">
      <div className="m3-heading">
        <h2 id="m3-chart">{t(l, "m3.chart")}</h2>
        <div className="m3-tabs">
          {metrics.map((m) => (
            <button
              key={m}
              aria-pressed={m === metric}
              onClick={() => setMetric(m)}
            >
              {t(l, `m3.${m}`)}
            </button>
          ))}
        </div>
      </div>
      <p>
        {t(l, metric === "sprint" ? "m3.quick" : "m3.peak")},{" "}
        {t(l, `m3.unit.${metric}`)}. {t(l, "m3.jump")}
      </p>
      <div className="m3-plot">
        {chapters.map((c) => (
          <button
            key={c.id}
            aria-pressed={active === c}
            onClick={() => {
              onSelect(c);
              jump("m3-story");
            }}
          >
            <div>
              <span style={{ height: (best(c, metric) / max) * 100 + "%" }}>
                <b>{value(best(c, metric), metric, l)}</b>
              </span>
            </div>
            <strong>{c.code}</strong>
            <small>{c.generation.start}</small>
          </button>
        ))}
      </div>
      <p className="m3-note">{t(l, "m3.note")}</p>
      <div className="m3-source">
        <a href={reference.url} target="_blank" rel="noreferrer">
          BMW M ·{" "}
          {new Date(reference.date).toLocaleDateString(l, {
            dateStyle: "medium",
            timeZone: "UTC",
          })}{" "}
          <ArrowUpRight size={16} />
        </a>
        <button onClick={() => jump("m3-story")}>
          {t(l, "m3.top")} <ArrowUp size={16} />
        </button>
      </div>
    </section>
  );
}
