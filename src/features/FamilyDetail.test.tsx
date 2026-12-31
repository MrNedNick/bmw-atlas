import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { families } from "../data/models";
import { FamilyDetail } from "./FamilyDetail";

describe("FamilyDetail", () => {
  it("places generation controls after the photo and omits an unknown volume summary", () => {
    const family = families.find((item) => item.id === "bmw-m4");
    expect(family).toBeDefined();
    if (!family) return;

    const generation = family.generations[0];
    const html = renderToStaticMarkup(
      <FamilyDetail
        family={family}
        generation={generation}
        onGeneration={() => undefined}
        hrefForGeneration={(id) => `?generation=${id}`}
        onBack={() => undefined}
        saved={false}
        onSave={() => undefined}
      />,
    );

    expect(html.indexOf("detail-visual")).toBeLessThan(
      html.indexOf('aria-label="Выбор поколения"'),
    );
    expect(html).toContain('aria-label="Выберите поколение"');
    expect(html).toContain('aria-label="Факты о семействе"');
    expect(html).toContain(`href="?generation=${generation.id}"`);
    expect(html).not.toContain("Тираж · нет данных");
    expect(html).not.toContain("Нет подтверждённых данных");
  });

  it("keeps a confirmed family volume as an optional fact", () => {
    const family = families.find((item) => item.volume);
    expect(family).toBeDefined();
    if (!family) return;

    const html = renderToStaticMarkup(
      <FamilyDetail
        family={family}
        generation={family.generations[0]}
        onGeneration={() => undefined}
        hrefForGeneration={(id) => `?generation=${id}`}
        onBack={() => undefined}
        saved={false}
        onSave={() => undefined}
      />,
    );

    expect(html).toContain(family.volume?.scope);
  });

  it("can link a model directly to its facelift comparison", () => {
    const family = families.find((item) => item.id === "bmw-x5")!;
    const generation = family.generations.find(
      (item) => item.id === "bmw-x5-g05",
    )!;
    const html = renderToStaticMarkup(
      <FamilyDetail
        family={family}
        generation={generation}
        onGeneration={() => undefined}
        hrefForGeneration={(id) => `?generation=${id}`}
        onBack={() => undefined}
        saved={false}
        onSave={() => undefined}
        language="en"
        comparisonHref="/bmw-atlas/?compare=bmw-x5"
      />,
    );

    expect(html).toContain('href="/bmw-atlas/?compare=bmw-x5"');
    expect(html).toContain("Compare before and after the facelift");
  });

  it("offers a direct garage link and a clear remove action after saving", () => {
    const family = families.find((item) => item.id === "bmw-x5")!;
    const model = (
      <FamilyDetail
        family={family}
        generation={family.generations[0]}
        onGeneration={() => undefined}
        hrefForGeneration={(id) => `?generation=${id}`}
        onBack={() => undefined}
        saved
        onSave={() => undefined}
        language="en"
        garageHref="/bmw-atlas/?saved=1"
      />
    );

    const html = renderToStaticMarkup(model);
    expect(html).toContain("Remove from garage");
    expect(html).toContain('href="/bmw-atlas/?saved=1"');
    expect(html).toContain("Open my garage");
  });
});

it("keeps driving specifications together and production facts below the hero", () => {
  const family = families.find((f) => f.id === "bmw-8-coupe")!;
  const generation = family.generations[0];
  const html = renderToStaticMarkup(
    <FamilyDetail
      family={family}
      generation={generation}
      language="en"
      saved={false}
      onSave={() => {}}
      onBack={() => {}}
      onGeneration={() => {}}
      hrefForGeneration={(id) => `?generation=${id}`}
    />,
  );
  const hero = html.split('class="hero-specifications"')[1].split("</dl>")[0];
  expect(hero).toContain("300 PS");
  expect(hero).toContain("450");
  expect(hero.indexOf("Power")).toBeLessThan(hero.indexOf("Torque"));
  expect(hero).not.toContain("30,621");
  expect(hero).not.toContain("Assembly");
  expect(html).toContain("30,621");
  expect(html).toContain("Rosslyn");
});
it("links the entire family filmstrip and only offers pairs when two photos exist", () => {
  for (const id of ["bmw-3-series", "bmw-m1", "bmw-x7"]) {
    const family = families.find((item) => item.id === id)!;
    const html = renderToStaticMarkup(
      <FamilyDetail
        family={family}
        generation={family.generations[0]}
        language="en"
        saved={false}
        onSave={() => {}}
        onBack={() => {}}
        onGeneration={() => {}}
        hrefForGeneration={(id) => "?generation=" + id}
      />,
    );
    expect(html).toContain('class="photo-open"');
    expect(html.includes('class="compare-open"')).toBe(
      family.generations.length > 1,
    );
    if (family.generations.length > 1)
      for (const item of family.generations)
        expect(html).toContain('href="?generation=' + item.id + '"');
  }
});

it("puts the section controls first and shows the M3 generation records together", () => {
  const family = families.find((f) => f.id === "bmw-m3")!;
  for (const language of ["en", "ru"] as const) {
    const html = renderToStaticMarkup(
      <FamilyDetail
        language={language}
        family={family}
        generation={family.generations.at(-1)!}
        saved={false}
        onSave={() => {}}
        onGeneration={() => {}}
        onBack={() => {}}
        storyLink={<a href="?view=m3">M3</a>}
        hrefForGeneration={(id) => "?generation=" + id}
      />,
    );
    expect(html.indexOf("detail-tabs")).toBeLessThan(
      html.indexOf("detail-hero"),
    );
    const hero = html
      .split('class="detail-hero"')[1]
      .split('class="overview-grid"')[0];
    expect(hero).toContain('href="?view=m3"');
    expect(hero).toContain("550");
    expect(hero).toContain("650");
    expect(hero).toContain(language === "ru" ? "3,4" : "3.4");
    expect(hero).toContain(
      language === "ru" ? "максимум поколения" : "generation peak",
    );
  }
});

it("keeps the selected angle with the model and falls back to its cover for unknown angles", () => {
  const family = families.find((f) => f.id === "bmw-m3")!;
  const render = (angle: string) =>
    renderToStaticMarkup(
      <FamilyDetail
        language="en"
        family={family}
        generation={family.generations.at(-1)!}
        saved={false}
        onSave={() => {}}
        onGeneration={() => {}}
        onBack={() => {}}
        angle={angle}
        onAngle={() => {}}
        hrefForGeneration={(id) => "?generation=" + id}
      />,
    );
  expect(render("rear")).toContain("editorial-bmw-m3-g80-rear.webp");
  expect(render("rear")).toContain("P90551002");
  expect(render("bad")).not.toContain("editorial-bmw-m3-g80-rear.webp");
  expect(render("bad")).toContain("editorial-bmw-m3-g80.webp");
});
