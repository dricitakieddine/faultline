import { useLayoutEffect, useRef } from 'react';
import { animate, onScroll } from 'animejs';
import { prefersReducedMotion } from '../lib/motion';

type RevealOptions = {
  selector?: string;
  y?: number;
  delayStep?: number;
  duration?: number;
  enter?: string;
};

/**
 * Threshold reveal driven by the Anime.js Scroll Observer (`onScroll`).
 * Each matching element reveals when its own enter threshold is crossed.
 */
export function useScrollReveal<T extends HTMLElement = HTMLDivElement>(
  options: RevealOptions = {},
) {
  const {
    selector = '[data-reveal]',
    y = 24,
    delayStep = 70,
    duration = 760,
    enter = 'bottom-=80 top',
  } = options;
  const ref = useRef<T>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (prefersReducedMotion()) return;

    const items = Array.from(root.querySelectorAll<HTMLElement>(selector));
    if (items.length === 0) return;

    const animations = items.map((item, index) =>
      animate(item, {
        y: [y, 0],
        opacity: [0, 1],
        duration,
        delay: (index % 4) * delayStep,
        ease: 'out(3)',
        autoplay: onScroll({
          target: item,
          enter,
          leave: 'top bottom',
          repeat: false,
        }),
      }),
    );

    return () => {
      animations.forEach((animation) => animation.revert());
    };
  }, [selector, y, delayStep, duration, enter]);

  return ref;
}
