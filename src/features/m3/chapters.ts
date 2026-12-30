import { editions } from "../../data/m3-editions";
import { families } from "../../data/browser-catalog";
import { sourceById } from "../../data/sources";
import { t, type Locale } from "../../i18n";

export const reference = sourceById["bmw-m3-generations"];
const family = families.find((f) => f.id === "bmw-m3")!;
export const details = ["body", "lights", "grille"] as const;
export type Detail = (typeof details)[number];
export const metrics = ["power", "torque", "sprint"] as const;
export type Metric = (typeof metrics)[number];

export const chapters = editions.map((entry) => {
  const generation = family.generations.find(
    (g) => g.id === "bmw-m3-" + entry.key,
  )!;
  const engine = generation.powertrains.find(
    (item) => item.id === generation.id + "-top",
  )!;
  return {
    ...entry,
    generation,
    id: generation.id,
    code: entry.key.toUpperCase(),
    motor: engine.name.split(" · ")[0],
    power: [entry.power, engine.power],
    torque: [entry.torque, engine.torque!],
  } as const;
});
export type Chapter = (typeof chapters)[number];

export function pairFor(id: string, against?: string) {
  const left = chapters.find((c) => c.id === id) ?? chapters[0];
  const last = chapters.at(-1)!;
  const right =
    chapters.find((c) => c.id === against && c !== left) ??
    (left === last ? chapters[0] : last);
  return [left, right] as const;
}
export function best(c: Chapter, m: Metric) {
  return c[m][m === "sprint" ? 0 : 1];
}
export function value(n: number, metric: Metric, lang: Locale) {
  return metric === "sprint"
    ? (n / 10).toFixed(1).replace(".", lang === "ru" ? "," : ".")
    : String(n);
}
export function years(c: Chapter, lang: Locale) {
  return c.generation.start + "–" + (c.generation.end ?? t(lang, "m3.now"));
}
