import { validateSafetyRatings, type SafetyRating } from "./ratings";
import { validateRevisions, type Revision } from "./revisions";

export type Fuel =
  | "Бензин"
  | "Дизель"
  | "Mild hybrid"
  | "Plug-in hybrid"
  | "Электро";
export type VehicleKind = "Автомобиль" | "Мотоцикл";
export interface Source {
  id: string;
  title: string;
  publisher: string;
  url: string;
  date: string;
  scope: string;
}
export interface Volume {
  value: number;
  relation: "около" | "более" | "менее";
  metric: "произведено" | "продано";
  scope: string;
  asOf: string;
  source: string;
}
export interface Powertrain {
  id: string;
  name: string;
  fuel: Fuel;
  power: number;
  powerUnit: "кВт" | "hp" | "PS";
  torque: number | null;
  gearbox: string | null;
  drive: string | null;
  market: string;
  asOf: string;
  source: string;
  note?: string;
}
export interface Generation {
  id: string;
  label: string;
  code: string;
  start: number;
  end: number | null;
  dateScope: string;
  description: string;
  highlights?: string[];
  source: string;
  revisions: Revision[];
  revisionCoverage: "partial";
  powertrains: Powertrain[];
  volume: Volume | null;
  assembly: string[];
  ratings: SafetyRating[];
  photo?: Photo;
}
export interface Photo {
  generationId: string;
  url: string;
  page: string;
  author: string;
  license: string;
  licenseUrl: string;
  subject: string;
  note?: string;
  reference?: {
    publisher: string;
    page: string;
    imageUrl: string;
    localFile: string;
    imageId: string;
    phase: "launch" | "facelift" | "model-year" | "historical";
    verifiedDetails: string[];
  };
}
export interface ModelFamily {
  id: string;
  brand: string;
  vehicleKind: VehicleKind;
  name: string;
  aliases: string[];
  tagline: string;
  summary: string;
  body: string[];
  source: string;
  countries: string[];
  countryScope: string;
  volume: Volume | null;
  generations: Generation[];
}
export interface IndexModel {
  id: string;
  make: string;
  name: string;
  source: string;
}
export interface IndexSnapshot {
  version: number;
  retrievedAt: string;
  makeCount: number;
  modelCount: number;
  scope: string;
  source: string;
  models: IndexModel[];
}
export interface Filters {
  query: string;
  year: string;
  fuel: string;
  body: string;
  country: string;
  savedOnly: boolean;
}
export const EMPTY_FILTERS: Filters = {
  query: "",
  year: "",
  fuel: "",
  body: "",
  country: "",
  savedOnly: false,
};
export function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[^a-zа-я0-9]+/g, " ")
    .trim();
}
export function matchesText(value: string, query: string) {
  const haystack = normalize(value);
  return normalize(query)
    .split(" ")
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}
export function findIndexStory(
  model: IndexModel,
  families: readonly ModelFamily[],
) {
  const make = normalize(model.make);
  const name = normalize(model.name);
  if (!make || !name) return undefined;

  const matches = families.filter((family) => {
    if (normalize(family.brand) !== make) return false;
    return [family.name, ...family.aliases].some((alias) => {
      const label = normalize(alias);
      return label === name || label === `${make} ${name}`;
    });
  });
  return matches.length === 1 ? matches[0] : undefined;
}
export function familyMatches(
  f: ModelFamily,
  filters: Filters,
  saved: string[] = [],
) {
  const searchable = [
    f.brand,
    f.name,
    ...f.aliases,
    ...f.generations.flatMap((g) => [
      g.label,
      g.code,
      ...(g.highlights ?? []),
      ...g.powertrains.map((p) => p.name),
    ]),
  ].join(" ");
  if (
    !matchesText(searchable, filters.query) ||
    (filters.body && !f.body.includes(filters.body)) ||
    (filters.country && !f.countries.includes(filters.country)) ||
    (filters.savedOnly && !saved.includes(f.id))
  )
    return false;
  return f.generations.some(
    (g) =>
      (!filters.year ||
        (g.start <= Number(filters.year) &&
          (g.end === null || g.end >= Number(filters.year)))) &&
      (!filters.fuel || g.powertrains.some((p) => p.fuel === filters.fuel)),
  );
}
export function formatYears(g: Generation, language: "ru" | "en" = "ru") {
  return `${g.start}–${g.end ?? (language === "en" ? "present" : "н. в.")}`;
}
export function formatVolume(v: Volume | null, language: "ru" | "en" = "ru") {
  if (!v)
    return language === "en"
      ? "No confirmed data"
      : "Нет подтверждённых данных";
  const relation =
    language === "ru"
      ? v.relation
      : ({ около: "about", более: "over", менее: "under" } as const)[
          v.relation
        ];
  const millions = v.value >= 1_000_000;
  const value = new Intl.NumberFormat(language, {
    maximumFractionDigits: millions ? 2 : 0,
  }).format(millions ? v.value / 1_000_000 : v.value);
  return `${relation} ${value}${millions ? (language === "en" ? " million" : " млн") : ""}`;
}
export function parseSelection(raw: string | null, allowed: string[]) {
  return [
    ...new Set((raw ?? "").split(",").filter((id) => allowed.includes(id))),
  ].slice(0, 4);
}
export function validateCatalog(
  families: ModelFamily[],
  sources: Source[],
): string[] {
  const errors: string[] = [],
    ids = new Set<string>(),
    sourceIds = new Set(sources.map((s) => s.id));
  const addId = (id: string) => {
    if (ids.has(id)) errors.push(`duplicate id: ${id}`);
    ids.add(id);
  };
  const source = (id: string) => {
    if (!sourceIds.has(id)) errors.push(`unknown source: ${id}`);
  };
  const volume = (v: Volume | null) => {
    if (!v) return;
    source(v.source);
    if (!Number.isFinite(v.value) || v.value < 0 || !v.scope || !v.asOf)
      errors.push("invalid volume");
  };
  for (const s of sources) {
    addId(s.id);
    if (!/^https:\/\//.test(s.url) || !s.date || !s.scope)
      errors.push(`invalid source: ${s.id}`);
  }
  for (const f of families) {
    if (f.brand !== "BMW") errors.push(`unsupported brand: ${f.id}`);
    if (f.vehicleKind !== "Автомобиль" && f.vehicleKind !== "Мотоцикл")
      errors.push(`unsupported vehicle kind: ${f.id}`);
    addId(f.id);
    source(f.source);
    volume(f.volume);
    for (const g of f.generations) {
      addId(g.id);
      source(g.source);
      volume(g.volume);
      if (
        !Number.isInteger(g.start) ||
        (g.end !== null && g.end < g.start) ||
        !g.dateScope
      )
        errors.push(`invalid dates: ${g.id}`);
      if (g.highlights?.some((item) => !item.trim()))
        errors.push(`invalid highlight: ${g.id}`);
      for (const r of g.revisions) {
        source(r.source);
      }
      errors.push(...validateRevisions(g.revisions, g));
      for (const p of g.powertrains) {
        addId(p.id);
        source(p.source);
        if (
          p.power <= 0 ||
          !p.market ||
          !p.asOf ||
          (p.torque !== null && p.torque < 0)
        )
          errors.push(`invalid powertrain: ${p.id}`);
      }
      if (
        g.photo &&
        (!g.photo.url.startsWith("images/") ||
          g.photo.generationId !== g.id ||
          !g.photo.author ||
          !g.photo.subject ||
          !g.photo.license ||
          !g.photo.page.startsWith("https://") ||
          !g.photo.licenseUrl.startsWith("https://"))
      )
        errors.push(`invalid photo: ${g.id}`);
      for (const rating of g.ratings)
        if (rating.status === "rated") source(rating.source);
      for (const error of validateSafetyRatings(g.ratings))
        errors.push(`${g.id}: ${error}`);
    }
  }
  return errors;
}
