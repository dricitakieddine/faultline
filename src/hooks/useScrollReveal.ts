import { useLayoutEffect, useRef } from 'react';
import { animate, stagger } from 'animejs';
import { prefersReducedMotion } from '../lib/motion';

type RevealOptions = {
  selector?: string;
  y?: number;
  x?: number;
  duration?: number;
  /** Delay step between items revealed in the same batch. */
  staggerStep?: number;
};

/**
 * Scroll-aware reveal built on Anime.js.
 * Elements rise, scale in and fade as soon as they approach the viewport. Elements already
 * in view reveal at once; elements below the fold reveal when they scroll in. Elements that
 * are jumped past (fast scroll, scrollbar drag, anchor jump) reveal on the next scan, so
 * nothing stays hidden. New nodes added by tabs or accordions are picked up through a
 * MutationObserver.
 */
export function useScrollReveal<T extends HTMLElement = HTMLDivElement>(
  options: RevealOptions = {},
) {
  const { selector = '[data-reveal]', y = 48, x = 0, duration = 920, staggerStep = 95 } = options;
  const ref = useRef<T>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;

    if (prefersReducedMotion()) {
      root.querySelectorAll<HTMLElement>(selector).forEach((el) => el.classList.add('is-in'));
      return;
    }

    const revealed = new WeakSet<HTMLElement>();
    let raf = 0;
    let batchTimer = 0;

    const revealBatch = (items: HTMLElement[]) => {
      if (items.length === 0) return;
      items.forEach((el) => {
        revealed.add(el);
        el.classList.add('is-in');
      });
      const params: Record<string, unknown> = {
        opacity: [0, 1],
        y: [y, 0],
        scale: [0.955, 1],
        duration,
        delay: stagger(staggerStep),
        ease: 'out(5)',
      };
      if (x !== 0) params.x = [x, 0];
      animate(items, params as never);
    };

    const scan = () => {
      const vh = window.innerHeight || 800;
      // Elements are revealed in small time batches so staggering stays natural even when
      // several rows enter together after a fast scroll.
      const pending = Array.from(root.querySelectorAll<HTMLElement>(selector)).filter((el) => {
        if (revealed.has(el)) return false;
        const rect = el.getBoundingClientRect();
        return rect.top < vh * 0.95;
      });
      if (pending.length === 0) return;

      // Everything already above the viewport (jumped past) reveals immediately with no stagger.
      const above = pending.filter((el) => el.getBoundingClientRect().bottom < 0);
      if (above.length > 0) revealBatch(above);

      const current = pending
        .filter((el) => el.getBoundingClientRect().bottom >= 0)
        .slice(0, 4);
      const rest = pending.length - above.length - current.length;

      if (current.length > 0) {
        // Group items that entered together (same top band) so cards cascade with stagger.
        revealBatch(current);
      }
      if (rest > 0) {
        if (batchTimer) window.clearTimeout(batchTimer);
        batchTimer = window.setTimeout(schedule, 90);
      }
    };

    const schedule = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        scan();
      });
    };

    scan();

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);

    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null;
    observer?.observe(root);

    const mutation =
      typeof MutationObserver !== 'undefined' ? new MutationObserver(schedule) : null;
    mutation?.observe(root, { childList: true, subtree: true });

    if (document.fonts?.ready) {
      document.fonts.ready.then(schedule).catch(() => undefined);
    }

    // Safety sweep for layout shifts after images, fonts or tab changes.
    const sweep = window.setTimeout(schedule, 600);
    const sweepLate = window.setTimeout(schedule, 1800);

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      observer?.disconnect();
      mutation?.disconnect();
      window.clearTimeout(batchTimer);
      window.clearTimeout(sweep);
      window.clearTimeout(sweepLate);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [selector, y, x, duration, staggerStep]);

  return ref;
}
