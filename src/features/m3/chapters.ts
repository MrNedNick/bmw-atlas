import { families } from "../../data/browser-catalog";
import { sourceById } from "../../data/sources";
import { t, type Locale } from "../../i18n";

export const reference = sourceById["bmw-m3-generations"];
const family = families.find((f) => f.id === "bmw-m3")!;
export const details = ["body", "lights", "grille"] as const;
export type Detail = (typeof details)[number];
export const metrics = ["power", "torque", "sprint"] as const;
export type Metric = (typeof metrics)[number];

// BMW M overview, 31 March 2026. Times are tenths of a second, quickest first.
// Focal points are percentages of each uncropped editorial frame.
const editions = [
  {
    key: "e30",
    layout: "i4",
    power: 195,
    torque: 230,
    sprint: [65, 73],
    lights: [55, 50],
    grille: [39, 50],
  },
  {
    key: "e36",
    layout: "i6",
    power: 286,
    torque: 320,
    sprint: [55, 60],
    lights: [46, 51],
    grille: [30, 52],
  },
  {
    key: "e46",
    layout: "i6",
    power: 343,
    torque: 365,
    sprint: [49, 55],
    lights: [68, 48],
    grille: [50, 48],
  },
  {
    key: "e90",
    layout: "v8",
    power: 420,
    torque: 400,
    sprint: [44, 53],
    lights: [50, 54],
    grille: [34, 55],
  },
  {
    key: "f80",
    layout: "turbo",
    power: 431,
    torque: 550,
    sprint: [39, 43],
    lights: [52, 54],
    grille: [37, 56],
  },
  {
    key: "g80",
    layout: "turbo",
    power: 480,
    torque: 550,
    sprint: [34, 42],
    lights: [45, 53],
    grille: [29, 59],
  },
] as const;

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
