import { useLayoutEffect, useRef } from 'react';
import { animate, scrambleText } from 'animejs';
import { prefersReducedMotion } from '../lib/motion';

type ScrambleTextProps = {
  text: string;
  className?: string;
  /** Decode from scrambled glyphs on first paint. */
  onMount?: boolean;
  delay?: number;
  duration?: number;
  chars?: string;
};

/**
 * Small text scrambler built on Anime.js `scrambleText`.
 * Used on mono labels and PASS / BLOCKED status words.
 */
export function ScrambleText({
  text,
  className,
  onMount = false,
  delay = 0,
  duration = 700,
  chars = 'A-Z0-9',
}: ScrambleTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const previous = useRef(text);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const from = previous.current;
    previous.current = text;

    if (prefersReducedMotion()) {
      el.textContent = text;
      return;
    }

    if (from === text && !onMount) {
      el.textContent = text;
      return;
    }

    // Start the scramble from the previous word so BLOCKED can visibly resolve to PASS.
    if (from !== text) el.textContent = from;

    const animation = animate(el, {
      innerHTML: scrambleText({
        text,
        chars,
        duration,
        ease: 'out(2)',
        perturbation: 0.18,
      }),
      delay,
    });

    return () => {
      animation.revert();
      if (ref.current) ref.current.textContent = text;
    };
  }, [text, onMount, delay, duration, chars]);

  return (
    <span ref={ref} className={className}>
      {text}
    </span>
  );
}
