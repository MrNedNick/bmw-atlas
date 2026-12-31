import { alternatives } from "../../data/assets/angles";
import type { Generation } from "../../domain/catalog";
import { t, type Locale } from "../../i18n";
import "./angles.css";

export interface AngleControls {
  angle?: string;
  onAngle?: (angle?: string) => void;
}

export function anglesFor(generation: Generation, angle?: string) {
  const extra = alternatives.filter((a) => a.generationId === generation.id);
  const picked = extra.find((a) => a.angle === angle);
  return { photo: picked ?? generation.photo, picked, extra };
}

export function AnglePicker({
  generation,
  language,
  angle,
  onAngle,
}: AngleControls & { generation: Generation; language: Locale }) {
  const { picked, extra } = anglesFor(generation, angle);
  if (!onAngle || !extra.length) return null;
  return (
    <div
      className="angle-picker"
      role="group"
      aria-label={t(language, "angle.choose")}
    >
      <button aria-pressed={!picked} onClick={() => onAngle()}>
        {t(
          language,
          extra.some((a) => a.angle === "front")
            ? "angle.main"
            : "angle.forward",
        )}
      </button>
      {extra.map((a) => (
        <button
          key={a.angle}
          aria-pressed={a === picked}
          onClick={() => onAngle(a.angle)}
        >
          {t(language, `angle.${a.angle}`)}
        </button>
      ))}
    </div>
  );
}
