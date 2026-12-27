import { useLayoutEffect, type RefObject } from 'react';
import { animate, createTimeline, onScroll, stagger } from 'animejs';
import { prefersReducedMotion } from '../lib/motion';

type MotionRefs = {
  mainRef: RefObject<HTMLElement | null>;
  progressRef: RefObject<HTMLElement | null>;
};

/**
 * Full-site choreography shared by every route.
 *
 * - Anime.js `onScroll({ sync })` scrubs to scroll position:
 *   top progress bar, `data-scrub` elements (rotate / rise / drift / scale) and the hero dial.
 * - Route entrance: a `createTimeline()` steps eyebrow -> title -> lede -> badges / actions.
 * - A MutationObserver binds `data-scrub` elements added later (tabs, accordions).
 *
 * Everything is skipped when `prefers-reduced-motion` is on: content shows in its final state.
 */
export function useGlobalMotion({ mainRef, progressRef }: MotionRefs, routeKey: string) {
  useLayoutEffect(() => {
    const root = mainRef.current;
    if (!root || prefersReducedMotion()) return;

    const animations: Array<{ revert: () => void }> = [];

    // 1. Scroll progress along the top edge, linked to the full document scroll.
    const bar = progressRef.current;
    if (bar) {
      animations.push(
        animate(bar, {
          scaleX: [0, 1],
          ease: 'linear',
          autoplay: onScroll({
            target: document.body,
            enter: 'top top',
            leave: 'bottom bottom',
            sync: true,
          }),
        }),
      );
    }

    // 2. Scroll-linked scrub for decorative layers and drawn elements.
    const bound = new WeakSet<HTMLElement>();
    const bindScrub = (scope: ParentNode) => {
      scope.querySelectorAll<HTMLElement>('[data-scrub]').forEach((el) => {
        if (bound.has(el)) return;
        bound.add(el);
        const kind = el.dataset.scrub;
        const amp = Number(el.dataset.scrubAmp ?? '36') || 36;
        let props: Record<string, unknown> | null = null;
        if (kind === 'rotate') {
          const reverse = el.dataset.scrubDir === 'rev' ? -1 : 1;
          props = { rotate: [-14 * reverse, 14 * reverse] };
        } else if (kind === 'rise') {
          props = { y: [amp, -amp] };
        } else if (kind === 'drift') {
          props = { x: [-amp, amp], y: [-amp * 0.8, amp * 0.8] };
        } else if (kind === 'scale') {
          props = { scale: [1.08, 0.94] };
        }
        if (!props) return;
        animations.push(
          animate(el, {
            ...props,
            ease: 'linear',
            autoplay: onScroll({
              target: el,
              enter: 'bottom top',
              leave: 'top bottom',
              sync: 0.8,
            }),
          }),
        );
      });
    };
    bindScrub(root);

    // Hero dial: gentle rise and tilt across the hero scroll distance.
    const hero = root.querySelector<HTMLElement>('.home-hero');
    const dial = hero?.querySelector<HTMLElement>('.dial');
    if (hero && dial) {
      animations.push(
        animate(dial, {
          y: [-6, 44],
          rotate: [-2.2, 2.2],
          ease: 'linear',
          autoplay: onScroll({
            target: hero,
            enter: 'top top',
            leave: 'top bottom',
            sync: 0.7,
          }),
        }),
      );
      const heroCopy = hero.querySelector<HTMLElement>('.hero-copy');
      if (heroCopy) {
        animations.push(
          animate(heroCopy, {
            y: [0, -34],
            opacity: [1, 0.55],
            ease: 'linear',
            autoplay: onScroll({
              target: hero,
              enter: 'top top',
              leave: 'top bottom',
              sync: 0.7,
            }),
          }),
        );
      }
    }

    // 3. Entrance choreography for inner-page headers (the home hero runs its own timeline).
    if (!hero) {
      const head = root.querySelector<HTMLElement>('.page-head');
      if (head) {
        const eyebrow = head.querySelector<HTMLElement>('.eyebrow');
        const title = head.querySelector<HTMLElement>('h1');
        const lede = head.querySelector<HTMLElement>('.page-lede');
        const extras = Array.from(
          head.querySelectorAll<HTMLElement>('.cap-badges, .page-actions'),
        );
        const timeline = createTimeline({ defaults: { ease: 'out(4)', duration: 760 } });
        let cursor = 30;
        if (eyebrow) {
          timeline.add(eyebrow, { opacity: [0, 1], x: [-16, 0], duration: 520 }, cursor);
          cursor += 70;
        }
        if (title) {
          timeline.add(
            title,
            { opacity: [0, 1], y: [34, 0], rotate: [0.8, 0], duration: 900 },
            cursor,
          );
          cursor += 170;
        }
        if (lede) {
          timeline.add(lede, { opacity: [0, 1], y: [18, 0], duration: 700 }, cursor);
          cursor += 110;
        }
        if (extras.length > 0) {
          timeline.add(
            extras,
            { opacity: [0, 1], y: [14, 0], duration: 620, delay: stagger(80) },
            cursor,
          );
        }
        animations.push(timeline);
      }
    }

    // 4. Bind scrub elements that appear later (tab panels, accordions).
    const observer =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver((records) => {
            let dirty = false;
            for (const record of records) {
              if (record.addedNodes.length > 0) {
                dirty = true;
                break;
              }
            }
            if (dirty) bindScrub(root);
          })
        : null;
    observer?.observe(root, { childList: true, subtree: true });

    // Re-measure observers after fonts and the first layout settle.
    const refresh = () => {
      // Touching a scroll dispatch makes ScrollObserver recompute bounds after web fonts load.
      window.dispatchEvent(new Event('resize'));
    };
    document.fonts?.ready.then(refresh).catch(() => undefined);

    return () => {
      observer?.disconnect();
      animations.forEach((animation) => animation.revert());
    };
  }, [mainRef, progressRef, routeKey]);
}
