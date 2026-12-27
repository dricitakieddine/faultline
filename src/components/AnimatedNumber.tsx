import { useLayoutEffect, useRef } from 'react';
import { animate } from 'animejs';
import { prefersReducedMotion } from '../lib/motion';

type AnimatedNumberProps = {
  value: number;
  /** Formats the tweened value. Defaults to a rounded integer. */
  format?: (value: number) => string;
  duration?: number;
  delay?: number;
  ease?: string;
  className?: string;
  /** Change this to restart the count (for example on every grader run). */
  replayKey?: string | number;
  /** Starting value on first paint. Default 0 so scores and prices count up. */
  from?: number;
};

/**
 * Tabular counter tweened with Anime.js on a plain proxy object.
 * Shows the final value immediately when reduced motion is enabled.
 */
export function AnimatedNumber({
  value,
  format,
  duration = 900,
  delay = 0,
  ease = 'out(4)',
  className,
  replayKey,
  from = 0,
}: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const displayed = useRef(value);
  const first = useRef(true);
  const formatRef = useRef(format);
  formatRef.current = format;

  const render = (raw: number) => {
    const fmt = formatRef.current;
    return fmt ? fmt(raw) : String(Math.round(raw));
  };

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const start = first.current ? from : displayed.current;
    first.current = false;

    if (prefersReducedMotion() || start === value) {
      el.textContent = render(value);
      displayed.current = value;
      return;
    }

    const proxy = { value: start };
    el.textContent = render(start);
    const animation = animate(proxy, {
      value,
      duration,
      delay,
      ease,
      onUpdate: () => {
        el.textContent = render(proxy.value);
      },
      onComplete: () => {
        el.textContent = render(value);
      },
    });
    displayed.current = value;

    return () => {
      animation.revert();
      displayed.current = value;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, replayKey, duration, delay, ease, from]);

  return (
    <span ref={ref} className={className}>
      {render(value)}
    </span>
  );
}
