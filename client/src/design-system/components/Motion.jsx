import { useEffect, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { SPRINGS } from "../tokens/theme.js";

export function Counter({ value, format = Math.round, calm }) {
  const number = useMotionValue(value);
  const display = useTransform(() => format(Math.round(number.get())));

  useEffect(() => {
    if (calm) {
      number.jump(value);
      return;
    }
    const animation = animate(number, value, { ...SPRINGS.effects, restDelta: 0.5 });
    return () => animation.stop();
  }, [calm, number, value]);

  if (calm) return format(value);
  return (
    <output aria-label={String(format(value))} aria-live="off">
      <motion.span aria-hidden="true">{display}</motion.span>
    </output>
  );
}

export function Progress({ label, value }) {
  const percent = Math.max(0, Math.min(100, value));
  return (
    <div
      className="motion-progress"
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(percent)}
      data-complete={percent === 100}
    >
      <span style={{ scale: `${percent / 100} 1` }} />
    </div>
  );
}

export function useSlideDirection(index) {
  const [position, setPosition] = useState({ index, direction: 0 });
  if (index !== position.index) {
    const direction = Math.sign(index - position.index);
    setPosition({ index, direction });
    return direction;
  }
  return position.direction;
}

export function trackMouse(event) {
  const surface = event.currentTarget;
  if (
    event.pointerType !== "mouse" ||
    surface.closest('[data-motion="off"]') ||
    !window.matchMedia("(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)").matches
  ) {
    clearMouse(event);
    return;
  }
  const bounds = surface.getBoundingClientRect();
  surface.dataset.mouse = "";
  surface.style.setProperty("--pointer-x", (event.clientX - bounds.left) / bounds.width);
  surface.style.setProperty("--pointer-y", (event.clientY - bounds.top) / bounds.height);
}

export function clearMouse(event) {
  delete event.currentTarget.dataset.mouse;
}
