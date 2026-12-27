import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { createTimeline } from 'animejs';
import { prefersReducedMotion } from '../lib/motion';

/**
 * Moves an absolutely positioned pill behind the element that carries
 * `data-pill-active="true"`. Motion is a fast, springy Anime.js timeline.
 * Re-measures after resize, font load, layout changes and RTL flips so the
 * indicator never lags or misaligns.
 */
export function useSlidingPill<T extends HTMLElement>(activeKey: string) {
  const containerRef = useRef<T>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const mounted = useRef(false);
  const moving = useRef(false);
  const settleTimer = useRef<number | null>(null);

  const reposition = useCallback((motion: boolean) => {
    const container = containerRef.current;
    const pill = pillRef.current;
    if (!container || !pill) return;

    if (settleTimer.current !== null) {
      window.clearTimeout(settleTimer.current);
      settleTimer.current = null;
    }

    const active = container.querySelector<HTMLElement>('[data-pill-active="true"]');
    if (!active) {
      pill.style.opacity = '0';
      moving.current = false;
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const activeRect = active.getBoundingClientRect();

    if (activeRect.width === 0 || containerRect.width === 0) {
      pill.style.opacity = '0';
      moving.current = false;
      return;
    }

    const x = activeRect.left - containerRect.left - container.clientLeft;
    const width = activeRect.width;

    if (!motion || prefersReducedMotion()) {
      pill.style.transform = `translateX(${x}px)`;
      pill.style.width = `${width}px`;
      pill.style.opacity = '1';
      moving.current = false;
      return;
    }

    moving.current = true;
    const timeline = createTimeline({ defaults: { ease: 'out(5)' } });
    timeline.add(pill, { x, width, opacity: 1, duration: 420 }, 0);

    // Re-measure once the tween is done in case fonts or labels changed size mid-flight.
    settleTimer.current = window.setTimeout(() => {
      settleTimer.current = null;
      moving.current = false;
      reposition(false);
    }, 470);
  }, []);

  useLayoutEffect(() => {
    reposition(mounted.current);
    mounted.current = true;
  }, [activeKey, reposition]);

  useEffect(
    () => () => {
      if (settleTimer.current !== null) {
        window.clearTimeout(settleTimer.current);
        settleTimer.current = null;
      }
    },
    [],
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Size, direction and font changes reposition without a slide animation.
    const softReposition = () => {
      if (!moving.current) reposition(false);
    };

    window.addEventListener('resize', softReposition);

    const active = container.querySelector<HTMLElement>('[data-pill-active="true"]');
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(softReposition) : null;
    observer?.observe(container);
    if (active) observer?.observe(active);

    const directionObserver = new MutationObserver(softReposition);
    directionObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['dir', 'style', 'class'],
    });

    if (document.fonts?.ready) {
      document.fonts.ready.then(softReposition).catch(() => undefined);
      document.fonts.addEventListener?.('loadingdone', softReposition);
    }

    return () => {
      window.removeEventListener('resize', softReposition);
      observer?.disconnect();
      directionObserver.disconnect();
      document.fonts?.removeEventListener?.('loadingdone', softReposition);
    };
  }, [activeKey, reposition]);

  return { containerRef, pillRef };
}
