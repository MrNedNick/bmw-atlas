import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Maximize,
  X,
} from "lucide-react";
import { useRef } from "react";
import { t, type Locale } from "../../i18n";
import {
  AnglePicker,
  anglesFor,
  type AngleControls,
} from "../media/AnglePicker";
import { VehicleImage } from "../media/VehicleImage";
import { useSwipe } from "../media/Filmstrip";
import {
  chapters,
  pairFor,
  years,
  value,
  best,
  metrics,
  type Chapter,
} from "./chapters";
import { Comparison, EvolutionChart } from "./Comparison";
import { jump } from "./jump";
import "./m3.css";

function Cylinders({ layout }: { layout: Chapter["layout"] }) {
  const count = layout === "v8" ? 8 : layout === "i4" ? 4 : 6;
  return (
    <span aria-hidden="true" className={"m3-block m3-" + layout}>
      {Array.from({ length: count }, (_, i) => (
        <i key={i} style={{ animationDelay: i * 65 + "ms" }} />
      ))}
    </span>
  );
}

export default function M3Evolution({
  language: l,
  generation,
  against,
  onChange,
  onModel,
  angle,
  onAngle,
}: {
  language: Locale;
  generation: string;
  against?: string;
  onChange: (id: string, against: string) => void;
  onModel: (id: string) => void;
} & AngleControls) {
  const [left, right] = pairFor(generation, against);
  const index = chapters.indexOf(left);
  const viewer = useRef<HTMLDialogElement>(null);
  function select(next: Chapter) {
    onChange(next.id, next === right ? left.id : right.id);
  }
  function step(by: number) {
    select(chapters[(index + by + chapters.length) % chapters.length]);
  }
  const { photo, picked } = anglesFor(left.generation, angle);
  const controls = (
    <AnglePicker
      generation={left.generation}
      language={l}
      angle={angle}
      onAngle={onAngle}
    />
  );
  const swipe = useSwipe(step);
  const arrows = (
    <div className="m3-arrows">
      <button aria-label={t(l, "m3.prev")} onClick={() => step(-1)}>
        <ArrowLeft size={20} />
      </button>
      <span>
        0{index + 1} <span>/ 06</span>
      </span>
      <button aria-label={t(l, "m3.next")} onClick={() => step(1)}>
        <ArrowRight size={20} />
      </button>
    </div>
  );
  return (
    <article className="m3">
      <section
        id="m3-story"
        tabIndex={-1}
        aria-labelledby="m3-title"
        onKeyDown={(event) => {
          if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey)
            return;
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          step(event.key === "ArrowLeft" ? -1 : 1);
        }}
      >
        <div className="m3-head">
          <h1 id="m3-title">
            <i className="m-stripes" />
            {t(l, "m3.title")}
          </h1>
          <button className="m3-action" onClick={() => jump("m3-compare")}>
            {t(l, "m3.compare")} <ArrowDown size={16} />
          </button>
        </div>
        <div className="m3-stage" {...swipe}>
          {controls}
          <button
            className="m3-car"
            aria-label={t(l, "photo.viewer.b585d5") + " · M3 " + left.code}
            onClick={() => viewer.current?.showModal()}
          >
            <VehicleImage
              key={photo!.url}
              photo={photo!}
              fetchPriority="high"
              alt={"BMW M3 " + left.code}
            />
            <span>
              <Maximize size={17} />
            </span>
          </button>
          <div className="m3-copy" aria-live="polite" aria-atomic="true">
            <div key={left.id}>
              <div className="m3-date">{years(left, l)}</div>
              <h2>
                M3 <span>{left.code}</span>
              </h2>
              <h3>{t(l, `m3.${left.key}.title`)}</h3>
              <p>{t(l, `m3.${left.key}.story`)}</p>
              <div className="m3-motor">
                <Cylinders layout={left.layout} />
                <strong>{left.motor}</strong> {t(l, `m3.${left.layout}`)}
              </div>
            </div>
          </div>
          <div className="m3-bottom">
            {arrows}
            <a
              href={
                "?view=models&model=bmw-m3&generation=" +
                left.id +
                (picked ? "&angle=" + picked.angle : "")
              }
              onClick={(e) => {
                if (
                  e.button ||
                  e.altKey ||
                  e.ctrlKey ||
                  e.metaKey ||
                  e.shiftKey
                )
                  return;
                e.preventDefault();
                onModel(left.id);
              }}
            >
              {t(l, "m3.model")} <ArrowUpRight size={16} />
            </a>
          </div>
          <div
            className="m3-records"
            key={left.key}
            role="group"
            aria-label={t(l, "m3.highlights")}
          >
            {metrics.map((m) => (
              <div key={m}>
                <strong>{value(best(left, m), m, l)}</strong>{" "}
                {t(l, `m3.unit.${m}`)}
                <small>{t(l, `m3.${m}`)}</small>
              </div>
            ))}
          </div>
        </div>
        <nav className="m3-rail" aria-label={t(l, "m3.tag")}>
          {chapters.map((c) => (
            <button
              key={c.id}
              aria-pressed={left === c}
              onClick={() => select(c)}
            >
              <VehicleImage thumbnail photo={c.generation.photo!} alt="" />
              <span>
                {c.code} <small>{c.generation.start}</small>
              </span>
            </button>
          ))}
        </nav>
        <dialog
          ref={viewer}
          className="m3-viewer"
          aria-label={t(l, "photo.viewer.b585d5")}
        >
          <button
            aria-label={t(l, "close.photo.0832d4")}
            onClick={() => viewer.current?.close()}
          >
            <X />
          </button>
          {controls}
          <img
            {...swipe}
            src={import.meta.env.BASE_URL + photo!.url}
            alt={"BMW M3 " + left.code}
          />
          <div>
            <strong>M3 {left.code}</strong>
            {arrows}
          </div>
        </dialog>
      </section>
      <Comparison language={l} left={left} right={right} onChange={onChange} />
      <EvolutionChart language={l} active={left} onSelect={select} />
    </article>
  );
}
