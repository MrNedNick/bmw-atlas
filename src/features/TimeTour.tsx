import { ArrowLeft, ArrowRight, ArrowUpRight, Shuffle } from "lucide-react";
import { allGenerations } from "../data/browser-catalog";
import { formatYears } from "../domain/catalog";
import { label, t, type Locale } from "../i18n";
import { Filmstrip, useSwipe } from "./media/Filmstrip";
import { VehicleImage } from "./media/VehicleImage";

const stops = [
  "bmw-r32-1923",
  "bmw-328-roadster",
  "bmw-507-roadster",
  "bmw-m1-e26",
  "bmw-m3-e30",
  "bmw-x5-e53",
  "bmw-i8-i12-lci",
  "bmw-m5-g90",
] as const;
export const timeTour = stops.map((id) => ({
  ...allGenerations.find((entry) => entry.generation.id === id)!,
  story: `tour.${id}` as const,
}));
const frames = timeTour.map((stop) => stop.generation);
export function TimeTour({
  language,
  spot,
  onSpot,
  onRandom,
  collectionHref,
  onCollection,
  modelHref,
  onModel,
}: {
  language: Locale;
  spot: string;
  onSpot: (id: string) => void;
  onRandom: () => void;
  collectionHref: string;
  onCollection: () => void;
  modelHref: (family: string, generation: string) => string;
  onModel: (family: string, generation: string) => void;
}) {
  const index = timeTour.findIndex(
    (entry) => entry.generation.id === (spot || "bmw-m1-e26"),
  );
  const { family, generation, story } = timeTour[index];
  const step = (direction: number) =>
    onSpot(frames[(index + direction + frames.length) % frames.length].id);
  const swipe = useSwipe(step);
  const modelLink = {
    href: modelHref(family.id, generation.id),
    onClick: (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      onModel(family.id, generation.id);
    },
  };
  return (
    <section className="time-tour" aria-label={t(language, "tour.title")}>
      <div className="tour-stage">
        <a
          {...modelLink}
          className="tour-art"
          {...swipe}
          tabIndex={-1}
          aria-label={family.name}
        >
          <VehicleImage
            key={generation.id}
            photo={generation.photo!}
            alt={label(language, generation.photo!.subject)}
            fetchPriority="high"
            draggable={false}
          />
        </a>
        <div className="tour-copy">
          <span className="tour-kicker">
            <i />
            {t(language, "tour.title")}
          </span>
          <div aria-live="polite" aria-atomic="true">
            <div key={generation.id} className="tour-story">
              <h1>
                BMW <em>{family.name}</em>
              </h1>
              <div className="tour-years">
                {formatYears(generation, language)}{" "}
                {family.name !== generation.code && (
                  <>
                    <span /> {generation.code}
                  </>
                )}
              </div>
              <p>{t(language, story)}</p>
            </div>
          </div>
          <div className="tour-links">
            <a className="tour-open" {...modelLink}>
              {t(language, "discover.the.story.582e60")}{" "}
              <ArrowUpRight size={19} />
            </a>
            <button
              onClick={onRandom}
              aria-label={t(language, "surprise.me.ea464f")}
              title={t(language, "surprise.me.ea464f")}
            >
              <Shuffle size={18} />
            </button>
          </div>
        </div>
      </div>
      <div className="tour-bar">
        <div className="tour-controls">
          <button
            onClick={() => step(-1)}
            aria-label={t(language, "tour.prev")}
          >
            <ArrowLeft size={18} />
          </button>
          <span>
            0{index + 1} <span>/ 0{timeTour.length}</span>
          </span>
          <button onClick={() => step(1)} aria-label={t(language, "tour.next")}>
            <ArrowRight size={18} />
          </button>
        </div>
        <a
          href={collectionHref}
          onClick={(event) => {
            if (
              event.button ||
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey ||
              event.altKey
            )
              return;
            event.preventDefault();
            onCollection();
          }}
        >
          {t(language, "all.models.a1334b")} <ArrowRight size={18} />
        </a>
      </div>
      <Filmstrip
        title={t(language, "tour.title")}
        items={frames}
        selected={generation.id}
        onSelect={onSpot}
        caption={(g) => (
          <>
            {g.start}{" "}
            <small>
              {
                timeTour.find((entry) => entry.generation.id === g.id)!.family
                  .name
              }
            </small>
          </>
        )}
      />
    </section>
  );
}
