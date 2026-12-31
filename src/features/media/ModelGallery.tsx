import "./model-gallery.css";
import { AnglePicker, anglesFor, type AngleControls } from "./AnglePicker";
import { useRef, useState, useEffect } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Columns2,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  formatYears,
  type Generation,
  type ModelFamily,
} from "../../domain/catalog";
import { type Locale, t, label } from "../../i18n";
import { modelDossiers } from "../../data/model-dossiers";
import { VehiclePhoto } from "./VehiclePhoto";
import { Filmstrip, useSwipe } from "./Filmstrip";

type Props = AngleControls & {
  family: ModelFamily;
  generation: Generation;
  language: Locale;
  against?: string;
  onGeneration: (id: string, against?: string) => void;
  hrefForGeneration: (id: string) => string;
};

export function ModelGallery({
  family,
  generation,
  language,
  onGeneration,
  against,
  angle,
  onAngle,
  hrefForGeneration,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [viewing, setViewing] = useState(false);
  const [zoom, setZoom] = useState(false);
  const dossier = modelDossiers[generation.id];
  const items = family.generations;
  const shots = items.filter((item) => item.photo);
  const variants = shots.length > 1;
  const index = items.indexOf(generation);
  const reference = generation.photo
    ? shots.find((item) => item.id === against && item !== generation)
    : undefined;
  useEffect(() => {
    if (reference && !dialog.current?.open) {
      setViewing(true);
      dialog.current?.showModal();
    }
  }, [reference]);
  function setReference(item: Generation | null) {
    onGeneration(generation.id, item?.id);
  }

  const step = (direction: number) => {
    const choices = dialog.current?.open
      ? shots.filter((item) => item !== reference)
      : items;
    const next =
      choices[
        (choices.indexOf(generation) + direction + choices.length) %
          choices.length
      ];
    if (next) choose(next.id);
  };
  function choose(id: string) {
    setZoom(false);
    onGeneration(id, id === reference?.id ? generation.id : reference?.id);
  }
  const { photo, picked, extra } = anglesFor(generation, angle);
  const controls = (
    <AnglePicker
      generation={generation}
      language={language}
      angle={angle}
      onAngle={
        onAngle &&
        ((next) => {
          setZoom(false);
          onAngle(next);
        })
      }
    />
  );
  const swipe = useSwipe((direction) => {
    if (!reference && extra.length && onAngle) {
      const choices = [undefined, ...extra];
      onAngle(
        choices[
          (choices.indexOf(picked) + direction + choices.length) %
            choices.length
        ]?.angle,
      );
    } else step(direction);
  });
  function compare() {
    setZoom(false);
    const position = shots.indexOf(generation);
    setReference(reference ? null : shots[position > 0 ? position - 1 : 1]);
  }
  function open(pair = false) {
    if (pair) compare();
    setViewing(true);
    dialog.current?.showModal();
  }
  const text = (item: Generation) =>
    item.code + " · " + formatYears(item, language);
  const picker = (
    active: Generation,
    entries: Generation[],
    title: string,
    onChange: (item: Generation) => void,
  ) => (
    <select
      aria-label={title}
      value={active.id}
      onChange={(event) =>
        onChange(entries.find((item) => item.id === event.target.value)!)
      }
    >
      {entries.map((item) => (
        <option key={item.id} value={item.id}>
          {text(item)}
        </option>
      ))}
    </select>
  );
  const caption = (item: Generation) => (
    <>
      {item.code.split(" / ")[0]} <small>{item.start}</small>
    </>
  );
  const arrows = (
    <>
      <button
        className="loupe-button"
        onClick={() => step(-1)}
        aria-label={t(language, "previous.photo.0de76c")}
      >
        <ArrowLeft size={18} />
      </button>
      <button
        className="loupe-button"
        onClick={() => step(1)}
        aria-label={t(language, "next.photo.4f561f")}
      >
        <ArrowRight size={18} />
      </button>
    </>
  );
  const compareText = t(language, "viewer.compare");
  const selection = t(language, "generation.selection.76670c");
  const select = t(language, "choose.generation.4f6322");
  return (
    <div className="detail-media-column">
      <div className="detail-visual blue" {...swipe}>
        <VehiclePhoto
          key={photo?.url ?? generation.id}
          photo={photo}
          priority
          language={language}
          planned={dossier?.subject}
          onOpen={() => open()}
        />
        {controls}
        {generation.photo && (
          <span className="expand-image">
            <Maximize2 size={17} />
          </span>
        )}
        {!generation.photo && dossier && (
          <details className="planned-photo-brief">
            <summary>{t(language, "photo.brief")}</summary>
            <p>{t(language, dossier.photoBrief)}</p>
            <p>{t(language, "photo.angle")}</p>
          </details>
        )}
      </div>
      {items.length > 1 && (
        <section aria-label={selection} className="model-picker">
          <div className="model-tools">
            {picker(generation, items, select, (item) => choose(item.id))}
            <span aria-live="polite">
              {index + 1} {t(language, "of.777fa2")} {items.length}
            </span>
            {variants && generation.photo && (
              <button className="compare-open" onClick={() => open(true)}>
                <Columns2 size={17} />
                {compareText}
              </button>
            )}
            {arrows}
          </div>
          <Filmstrip
            items={items}
            selected={generation.id}
            title={selection}
            caption={caption}
            onSelect={choose}
            hrefFor={hrefForGeneration}
          />
        </section>
      )}
      <dialog
        className="model-viewer"
        ref={dialog}
        aria-label={family.brand + " " + family.name}
        onClose={() => {
          setViewing(false);
          if (reference) setReference(null);
          setZoom(false);
        }}
        onKeyDown={(event) => {
          if (event.target instanceof HTMLSelectElement || zoom) return;
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            step(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        <header>
          <strong>BMW {family.name}</strong>
          {variants && (
            <button
              className="compare-open"
              aria-pressed={!!reference}
              onClick={compare}
            >
              <Columns2 size={17} />
              {reference ? t(language, "viewer.single") : compareText}
            </button>
          )}
          {!reference && (
            <button
              className="loupe-button"
              aria-label={t(language, zoom ? "viewer.fit" : "viewer.zoom")}
              onClick={() => setZoom(!zoom)}
            >
              {zoom ? <ZoomOut size={20} /> : <ZoomIn size={20} />}
            </button>
          )}
          <button
            className="loupe-button viewer-close"
            aria-label={t(language, "close.photo.0832d4")}
            onClick={() => dialog.current?.close()}
          >
            <X size={20} />
          </button>
        </header>
        {viewing && !reference && controls}
        {viewing && (
          <div className="viewer-stage" {...(!zoom ? swipe : {})}>
            {(reference ? [reference, generation] : [generation]).map(
              (item) => (
                <figure key={item === generation ? "active" : "reference"}>
                  <div
                    className={zoom ? "zoomed" : ""}
                    tabIndex={zoom ? 0 : undefined}
                    ref={(el) => {
                      if (el && zoom) {
                        el.scrollLeft = el.clientWidth / 2;
                        el.scrollTop = el.clientHeight / 2;
                      }
                    }}
                  >
                    <img
                      key={item.id}
                      src={
                        import.meta.env.BASE_URL +
                        (item === generation ? photo! : item.photo!).url
                      }
                      alt={label(
                        language,
                        (item === generation ? photo! : item.photo!).subject,
                      )}
                    />
                  </div>
                  <figcaption aria-live="polite">
                    {reference && shots.length > 2
                      ? picker(
                          item,
                          shots.filter(
                            (g) =>
                              g !==
                              (item === reference ? generation : reference),
                          ),
                          item === reference
                            ? t(language, "viewer.reference")
                            : select,
                          (g) =>
                            item === reference ? setReference(g) : choose(g.id),
                        )
                      : text(item)}
                  </figcaption>
                </figure>
              ),
            )}
          </div>
        )}
        {viewing && variants && (
          <footer>
            {(!reference || shots.length > 2) && arrows}
            <Filmstrip
              items={shots}
              selected={generation.id}
              title={selection}
              caption={caption}
              onSelect={choose}
            />
          </footer>
        )}
      </dialog>
    </div>
  );
}
