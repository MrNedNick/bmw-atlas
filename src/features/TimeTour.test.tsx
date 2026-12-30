import { expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { TimeTour, timeTour } from "./TimeTour";

it("keeps the tour chronological with a photograph and direct model link for each stop", () => {
  const years = timeTour.map((s) => s.generation.start);
  expect(years).toEqual([...years].sort((a, b) => a - b));
  expect(new Set(years).size).toBe(8);
  for (const { family, generation } of timeTour) {
    expect(generation.photo).toBeDefined();
    for (const language of ["ru", "en"] as const) {
      const html = renderToStaticMarkup(
        <TimeTour
          language={language}
          spot={generation.id}
          onSpot={() => {}}
          onRandom={() => {}}
          onCollection={() => {}}
          collectionHref="?view=models"
          modelHref={(family, model) => family + "/" + model}
          onModel={() => {}}
        />,
      );
      expect(html).toContain(`href="${family.id}/${generation.id}"`);
      expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
    }
  }
});
