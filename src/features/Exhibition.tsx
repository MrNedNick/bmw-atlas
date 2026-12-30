import { TimeTour } from "./TimeTour";
import { VehicleImage } from "./media/VehicleImage";
import { t } from "../i18n";
import { ArrowUpRight } from "lucide-react";
import type { MouseEvent, ReactNode } from "react";
import { families } from "../data/browser-catalog";
import { FaceliftExhibit } from "./FaceliftExhibit";
import type { Language } from "../lib/preferences";

const stories = [
  {
    family: "bmw-isetta",
    generation: "bmw-isetta-standard",
    label: "story.bc86a7d34c",
    text: "story.d14446e26c",
  },
  {
    family: "bmw-i8",
    generation: "bmw-i8-i12-lci",
    label: "story.f430006148",
    text: "story.368618a0fd",
  },
  {
    family: "bmw-gs-boxer",
    generation: "bmw-gs-r80",
    label: "story.74cd5a31bd",
    text: "story.8d23fcea05",
  },
] as const;

function follow(event: MouseEvent<HTMLAnchorElement>, action: () => void) {
  if (
    event.button ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return;
  event.preventDefault();
  action();
}

export function Exhibition({
  storyLink,
  language,
  modelHref,
  onModel,
  collectionHref,
  onCollection,
  onRandom,
  spot,
  onSpot,
  faceliftSelection,
  onFaceliftSelection,
}: {
  storyLink?: ReactNode;
  language: Language;
  modelHref: (family: string, generation: string) => string;
  onModel: (family: string, generation: string) => void;
  collectionHref: string;
  onCollection: () => void;
  onRandom: () => void;
  spot: string;
  onSpot: (id: string) => void;
  faceliftSelection: number;
  onFaceliftSelection: (index: number) => void;
}) {
  return (
    <div className="exhibition">
      <TimeTour
        {...{
          language,
          spot,
          onSpot,
          onRandom,
          collectionHref,
          onCollection,
          modelHref,
          onModel,
        }}
      />
      {storyLink}
      <section className="museum-stories" aria-labelledby="discovery-title">
        <div className="section-heading">
          <div>
            <span className="eyebrow">
              {t(language, "follow.your.curiosity.44e49e")}
            </span>
            <h2 id="discovery-title">
              {t(language, "three.different.ways.in.ef1657")}
            </h2>
          </div>
          <span className="museum-section-note">
            {t(language, "different.eras.different.ideas.dd66f8")}
          </span>
        </div>
        <div className="discovery-grid">
          {stories.map((story, i) => {
            const family = families.find((f) => f.id === story.family)!;
            const generation = family.generations.find(
              (g) => g.id === story.generation,
            )!;
            return (
              <a
                className="discovery-card"
                key={story.family}
                href={modelHref(story.family, story.generation)}
                onClick={(e) =>
                  follow(e, () => onModel(story.family, story.generation))
                }
              >
                <div className="discovery-image">
                  <VehicleImage
                    photo={generation.photo!}
                    compact
                    alt={generation.photo!.subject}
                    loading="lazy"
                  />
                  <span>0{i + 1}</span>
                </div>
                <span className="eyebrow">
                  BMW {family.name} · {generation.start}
                </span>
                <h3>{t(language, story.label)}</h3>
                <p>{t(language, story.text)}</p>
                <span className="discovery-link">
                  {t(language, "discover.the.story.582e60")}
                  <ArrowUpRight size={18} />
                </span>
              </a>
            );
          })}
        </div>
      </section>
      <FaceliftExhibit
        selected={faceliftSelection}
        onSelect={onFaceliftSelection}
        language={language}
        modelHref={modelHref}
        onModel={onModel}
      />
    </div>
  );
}
