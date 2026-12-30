import { expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import {
  best,
  chapters,
  metrics,
  pairFor,
  reference,
  value,
  details,
} from "./chapters";
import M3Evolution from "./M3Evolution";
import { t } from "../../i18n";

it("keeps the six illustrated chapters tied to the dated BMW M range endpoints", () => {
  expect(reference.date).toBe("2026-03-31");
  expect(
    chapters.map((c) => [
      c.generation.start,
      c.motor,
      ...c.power,
      ...c.torque,
      ...c.sprint,
    ]),
  ).toEqual([
    [1986, "S14", 195, 238, 230, 240, 65, 73],
    [1992, "S50", 286, 321, 320, 350, 55, 60],
    [2000, "S54", 343, 360, 365, 370, 49, 55],
    [2007, "S65", 420, 450, 400, 440, 44, 53],
    [2014, "S55", 431, 460, 550, 600, 39, 43],
    [2020, "S58", 480, 550, 550, 650, 34, 42],
  ]);
  for (const c of chapters) {
    expect(c.generation.source).toBe(reference.id);
    expect(c.generation.photo?.reference?.imageId).toBeTruthy();
    for (const d of [c.lights, c.grille])
      for (const point of d) expect(Math.abs(50 - point)).toBeLessThan(32);
  }
});
it("keeps pairs distinct on incomplete, duplicate and foreign links", () => {
  const [first, last] = pairFor("bmw-m1", "unknown");
  expect(first.code).toBe("E30");
  expect(last.code).toBe("G80");
  expect(pairFor(last.id, last.id)).toEqual([last, first]);
  expect(metrics.map((m) => best(last, m) - best(first, m))).toEqual([
    312, 410, -31,
  ]);
  expect(value(31, "sprint", "ru")).toBe("3,1");
  for (const a of chapters)
    for (const b of chapters) {
      const [x, y] = pairFor(a.id, b.id);
      expect(x).toBe(a);
      expect(y).not.toBe(a);
      if (a !== b) expect(y).toBe(b);
    }
});
it("renders each chapter and its full model link in both languages", () => {
  for (const language of ["en", "ru"] as const)
    for (const c of chapters) {
      const html = renderToStaticMarkup(
        <M3Evolution
          language={language}
          generation={c.id}
          onChange={() => {}}
          onModel={() => {}}
        />,
      );
      expect(html).toContain("model=bmw-m3&amp;generation=" + c.id);
      expect(html).toContain(reference.url);
      expect(html).toContain(c.motor);
      expect(html).not.toContain("undefined");
      for (const d of details)
        expect(t(language, `m3.${c.key}.${d}`).length).toBeGreaterThan(30);
    }
});
