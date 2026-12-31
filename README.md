# BMW Atlas

An independent BMW encyclopedia covering generations, model-year updates, powertrains, production, and source-backed editorial imagery.

**[Open BMW Atlas](https://mrnednick.github.io/bmw-atlas/)**

![BMW Atlas, Through the years](docs/through-the-years.jpg)

## Explore

- [M3 Evolution](https://mrnednick.github.io/bmw-atlas/?view=m3) follows six generations from E30 to G80. [Compare their grilles](https://mrnednick.github.io/bmw-atlas/?view=m3&generation=bmw-m3-e30&against=bmw-m3-g80#m3-grille), switch to headlights, or pick another pair. The two stopwatches show the best published 0–100 km/h times in the [BMW M overview](https://www.bmw-m.com/en/topics/magazine-article-pool/bmw-m3-generationen.html). Select any bar in the chart to revisit that generation.
- [Through the years](https://mrnednick.github.io/bmw-atlas/?spot=bmw-m1-e26) opens an eight-stop tour. Swipe the image, select a thumbnail or use the arrow keys on the strip. Each stop links to its full story.
- [See the M3 G80 from behind](https://mrnednick.github.io/bmw-atlas/?view=models&model=bmw-m3&generation=bmw-m3-g80&angle=rear). In the model overview, tap the angle selector or swipe the picture to change the view. The arrows below the photo switch generations. Extra views are also available for the X6 G06, X7 G07 and X4 M F98 facelift.
- [Browse by year](https://mrnednick.github.io/bmw-atlas/?view=models&order=year) groups versions by their first recorded year. The chart in Filters counts every version whose documented period includes the selected year. Overlapping generations can both appear. These counts describe the collection, not production volumes.
- [Compare the E30 and G20](https://mrnednick.github.io/bmw-atlas/?view=models&model=bmw-3-series&generation=bmw-g20&against=bmw-e30). Change either photo, copy the URL to share the pair or switch to one photo for a closer look. Each picture shows an individual example. Camera angles, finishes and trim can differ.
- Press `/` to search. Escape closes the viewer. The tour and photo transitions respect reduced motion.

## Coverage

- 260 **BMW-only** names from NHTSA vPIC. This is a regulatory index that includes motorcycle names; it is not a complete technical history of every BMW.
- 51 families and 122 generations or overview branches, covering core series, BMW X, M, i, Isetta and Motorrad. The [coverage report](docs/catalog-status.md) lists the exact scope.
- 132 catalog images include 122 BMW covers, four extra views and six ALPINA photographs. Reference-backed images identify their source and the visual details checked against it.
- English and Russian share typed dictionaries. Collection summaries and all 122 generation introductions are bilingual; legacy deep-detail content is still being migrated. See [localization](docs/localization.md).

The catalog is expanding across historic and current BMW cars, M, i, X, Z, rare versions, race cars, concepts, and Motorrad. Missing information does not imply that a model, update, or powertrain did not exist. See the [data contract](docs/data-sources.md), [coverage plan](docs/coverage.md), and [catalog roadmap](docs/catalog-roadmap.md).

The compact collection opens with collapsed filters. Historic BMW cars share one compact grid in the collection. Each cover links to its model history. Saved models have a direct link to My garage, and X5, X6 and X7 facelift pairs have shareable comparison links. The separate **Ateliers** page introduces ALPINA, Hartge and AC Schnitzer, with their historical roles kept distinct. Its six B3 and B5 GT cards have separate photographs for each body style and phase, dated specifications and expandable image credits.

## Development

Requires Node.js 22.18 or later:

```sh
npm ci
npm run dev
```

`npm run data:export` creates static family JSON and compressed snapshots; development and production builds refresh them automatically. Detailed family histories load when opened. `npm run images:resize` prepares 480/960 px AVIF and WebP covers after adding photographs.

Run checks with `npm run check`, `npm test`, `npm run data:validate`, and `npm run build`. `npm run preview` serves the production build. `npm run data:import` refreshes the BMW-only index and preserves the last valid snapshot if an import fails.

Catalog data ships with the application; browsing does not require external APIs. Theme, language, and garage preferences persist in the browser. Legacy links to unavailable models return to the catalog, and only existing BMW entries appear in saved items.

The family view groups generation cards beneath a family history. Series, era or year, body style, assembly country, fuel and facelift filters stay in the URL. Active filters can be removed individually with the panel closed. Body styles and assembly countries describe the family. Fuel matches recorded powertrains only.

Switching generations keeps a single model entry in browser history. Back returns to the previous catalog position, and model cards support opening in a new tab. The photo gallery includes an enlarged viewer with previous/next controls, arrow-key navigation and Escape to close. Image credits remain available in expandable captions.

The internal project name is `motor-atlas`; the public route is `/bmw-atlas/`. BMW Atlas is not an official BMW website.

## GitHub Pages

The workflow checks formatting, types, tests, and catalog data before publishing `main`. In Settings → Pages, select GitHub Actions. Builds with `GITHUB_PAGES=true` use `/bmw-atlas/`; model links keep state in the query string and work without server rewrites. See [deployment](docs/deployment.md).

For exact per-generation coverage, see [catalog status](docs/catalog-status.md). Run `npm run data:report` after changing catalog data.
