import { yearCounts } from "./YearChart";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { families } from "../data/models";
import { EMPTY_FILTERS } from "../domain/catalog";
import {
  CollectionCatalog,
  collectionSelection,
  isFacelift,
} from "./CollectionCatalog";
const selection = {
  collection: "",
  decade: "",
  phase: "" as const,
  filters: { ...EMPTY_FILTERS },
};
describe("collection chapters", () => {
  it("shows every generation exactly once with no filter", () => {
    const ids = collectionSelection(families, selection, []).flatMap((e) =>
      e.generations.map((g) => g.id),
    );
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBe(
      families.reduce((n, f) => n + f.generations.length, 0),
    );
  });
  it("intersects decade, collection, query and facelift on the same generation", () => {
    const selected = collectionSelection(
      families,
      {
        ...selection,
        collection: "x",
        decade: "2020",
        phase: "facelift",
        filters: { ...EMPTY_FILTERS, query: "BMW G07" },
      },
      [],
    );
    expect(selected.flatMap((e) => e.generations.map((g) => g.id))).toEqual([
      "bmw-x7-g07-lci",
    ]);
    expect(
      collectionSelection(
        families,
        { ...selection, decade: "1920", phase: "facelift" },
        [],
      ),
    ).toEqual([]);
  });
  it("limits a chassis search to its versions even when the family has chassis aliases", () => {
    const find = (query: string) =>
      collectionSelection(
        families,
        { ...selection, filters: { ...EMPTY_FILTERS, query } },
        [],
      ).flatMap((e) => e.generations.map((g) => g.id));
    expect(find("F22")).toEqual(["bmw-2-f22", "bmw-2-f22-lci"]);
    expect(find("F22 LCI")).toEqual(["bmw-2-f22-lci"]);
  });
  it("does not classify a model-year update or a whole lineage as a facelift", () => {
    const g = families
      .flatMap((f) => f.generations)
      .find((g) => g.id === "bmw-2-g42-2024")!;
    expect(isFacelift(g)).toBe(false);
    const lineage = families
      .flatMap((f) => f.generations)
      .find((g) => g.id === "bmw-m3-g80")!;
    expect(isFacelift(lineage)).toBe(false);
  });
  it("collects historic cars in one grid without losing model links", () => {
    const classics = families.filter((f) =>
      ["bmw-isetta", "bmw-328", "bmw-e9"].includes(f.id),
    );
    const html = renderToStaticMarkup(
      <CollectionCatalog
        expanded={false}
        onExpandedChange={() => {}}
        families={classics}
        selection={selection}
        saved={[]}
        language="en"
        onChange={() => {}}
        onSave={() => {}}
        onOpen={() => {}}
        hrefFor={(f, g) => `?model=${f.id}&generation=${g.id}`}
      />,
    );
    expect(html.match(/class="archive-grid"/g)).toHaveLength(1);
    expect(html).toContain("Historic BMW cars");
    expect(html).not.toContain('class="archive-family-heading"');
    for (const family of classics)
      for (const generation of family.generations)
        expect(html).toContain(`generation=${generation.id}`);
  });
  it("provides real model links for new tabs and keeps the garage separate", () => {
    const family = families.find((f) => f.id === "bmw-x7")!;
    const html = renderToStaticMarkup(
      <CollectionCatalog
        expanded={false}
        onExpandedChange={() => {}}
        families={[family]}
        selection={selection}
        saved={[]}
        language="en"
        onChange={() => {}}
        onSave={() => {}}
        onOpen={() => {}}
        hrefFor={(f, g) => `?model=${f.id}&generation=${g.id}`}
      />,
    );
    expect(html).toContain(
      'href="?model=bmw-x7&amp;generation=bmw-x7-g07-lci"',
    );
    expect(html).toContain('aria-label="Save to garage BMW X7"');
    expect(html).not.toMatch(/[А-Яа-яЁё]/);
    expect(html).toMatch(/id="archive-filter-options" hidden=""/);
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('role="status"');
  });
});

it("counts overlapping versions in each year, including both endpoints and open periods", () => {
  const items = families.flatMap((f) => f.generations);
  const counts = yearCounts(items, 1923, 2026);
  expect(counts).toHaveLength(104);
  for (const { year, count } of counts) {
    const matches = collectionSelection(
      families,
      { ...selection, filters: { ...EMPTY_FILTERS, year: String(year) } },
      [],
    ).flatMap((entry) => entry.generations);
    expect(count).toBe(matches.length);
  }
});
it("can remove a country, year, fuel and body filter with the panel collapsed", () => {
  const html = renderToStaticMarkup(
    <CollectionCatalog
      expanded={false}
      onExpandedChange={() => {}}
      families={families}
      selection={{
        ...selection,
        filters: {
          ...EMPTY_FILTERS,
          year: "2020",
          country: "Германия",
          body: "Седан",
          fuel: "Бензин",
        },
      }}
      saved={[]}
      language="en"
      onChange={() => {}}
      onSave={() => {}}
      onOpen={() => {}}
      hrefFor={() => "?"}
    />,
  );
  expect(html.match(/aria-label="Remove filter/g)).toHaveLength(4);
  expect(html).toContain("Assembly · Germany");
  expect(html).toContain("Fuel · Petrol");
  expect(html).toContain("Body style · Saloon");
});

it("places every matching version once in its opening decade and links its exact generation", () => {
  const selected = { ...selection, chronological: true, collection: "m" };
  const entries = collectionSelection(families, selected, []);
  const html = renderToStaticMarkup(
    <CollectionCatalog
      expanded={false}
      onExpandedChange={() => {}}
      families={families}
      selection={selected}
      saved={[]}
      language="en"
      onChange={() => {}}
      onSave={() => {}}
      onOpen={() => {}}
      hrefFor={(f, g) => "?generation=" + g.id}
    />,
  );
  const times = [...html.matchAll(/<time>(\d+)<\/time>/g)].map((match) =>
    Number(match[1]),
  );
  expect(times).toEqual(
    entries
      .flatMap((e) => e.generations.map((g) => g.start))
      .sort((a, b) => a - b),
  );
  expect(html).toContain('href="?generation=bmw-m1-e26"');
  expect(html).not.toContain('href="?generation=bmw-e30"');
});
