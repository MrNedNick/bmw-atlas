import type { MouseEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { type Locale, t } from "../i18n";
import type { Generation, ModelFamily } from "../domain/catalog";
import { VehicleImage } from "./media/VehicleImage";

type Entry = { family: ModelFamily; generations: Generation[] };
export function byDecade(entries: Entry[]) {
  const ordered = entries
    .flatMap(({ family, generations }) =>
      generations.map((generation) => ({ family, generation })),
    )
    .sort((a, b) => a.generation.start - b.generation.start);
  const groups = new Map<number, typeof ordered>();
  for (const item of ordered) {
    const year = item.generation.start;
    const decade = year - (year % 10);
    if (!groups.has(decade)) groups.set(decade, []);
    groups.get(decade)!.push(item);
  }
  return Array.from(groups);
}

export function Chronology({
  entries,
  language,
  hrefFor,
  follow,
}: {
  entries: Entry[];
  language: Locale;
  hrefFor: (family: ModelFamily, generation: Generation) => string;
  follow: (
    event: MouseEvent<HTMLAnchorElement>,
    family: ModelFamily,
    generation: Generation,
  ) => void;
}) {
  const chapters = byDecade(entries);
  const name = (year: number) => year + (language === "ru" ? "-е" : "s");
  return (
    <div className="chronology">
      <p>{t(language, "chronology.scope")}</p>
      {chapters.length > 1 && (
        <nav aria-label={t(language, "chronology.jump")}>
          {chapters.map(([year]) => (
            <button
              key={year}
              onClick={() => {
                const target = document.getElementById("era-" + year)!;
                target.focus({ preventScroll: true });
                target.scrollIntoView({ block: "start", behavior: "instant" });
              }}
            >
              {name(year)}
            </button>
          ))}
        </nav>
      )}
      {chapters.map(([decade, items]) => (
        <section key={decade} aria-labelledby={"era-" + decade}>
          <h2 id={"era-" + decade} tabIndex={-1}>
            {name(decade)}
          </h2>
          <div className="year-wall">
            {items.map(({ family, generation: g }) => (
              <a
                key={g.id}
                href={hrefFor(family, g)}
                onClick={(event) => follow(event, family, g)}
              >
                {g.photo && (
                  <VehicleImage photo={g.photo} compact alt="" loading="lazy" />
                )}
                <div>
                  <time>{g.start}</time>
                  <span>{g.code}</span>
                  <ArrowUpRight size={16} />
                </div>
                <h3>BMW {family.name}</h3>
              </a>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
