import {
  useLayoutEffect,
  useRef,
  type ReactNode,
  type TouchEvent,
} from "react";
import type { Generation } from "../../domain/catalog";
import { VehicleImage } from "./VehicleImage";

export function useSwipe(step: (direction: number) => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  return {
    onTouchStart(e: TouchEvent) {
      const touch = e.touches[0];
      start.current =
        e.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
    },
    onTouchCancel() {
      start.current = null;
    },
    onTouchEnd(e: TouchEvent) {
      const origin = start.current;
      start.current = null;
      if (!origin || e.touches.length) return;
      const dx = e.changedTouches[0].clientX - origin.x;
      const dy = e.changedTouches[0].clientY - origin.y;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5)
        step(dx < 0 ? 1 : -1);
    },
  };
}

export function Filmstrip({
  items,
  selected,
  title,
  caption,
  onSelect,
}: {
  items: Generation[];
  selected: string;
  title: string;
  caption: (item: Generation) => ReactNode;
  onSelect: (id: string) => void;
}) {
  const strip = useRef<HTMLDivElement>(null);
  const previous = useRef<string | null>(null);
  useLayoutEffect(() => {
    const row = strip.current!;
    const button = row.querySelector<HTMLElement>("[aria-pressed=true]");
    if (!button) return;
    row.scrollTo({
      left: button.offsetLeft + (button.offsetWidth - row.clientWidth) / 2,
      behavior:
        previous.current &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "smooth"
          : "instant",
    });
    previous.current = selected;
  }, [selected]);
  return (
    <div ref={strip} className="filmstrip" role="group" aria-label={title}>
      {items.map((item, index) => (
        <button
          key={item.id}
          aria-pressed={selected === item.id}
          onClick={() => onSelect(item.id)}
          onKeyDown={(event) => {
            const direction =
              event.key === "ArrowLeft"
                ? -1
                : event.key === "ArrowRight"
                  ? 1
                  : 0;
            if (!direction) return;
            event.preventDefault();
            event.stopPropagation();
            const next = (index + direction + items.length) % items.length;
            (strip.current!.children[next] as HTMLButtonElement).focus({
              preventScroll: true,
            });
            onSelect(items[next].id);
          }}
        >
          {item.photo && (
            <VehicleImage photo={item.photo} thumbnail alt="" loading="lazy" />
          )}
          <span>{caption(item)}</span>
        </button>
      ))}
    </div>
  );
}
