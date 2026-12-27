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
 *   top progress rail, `data-scrub` elements (rotate / rise / drift / scale), the hero
 *   visual and the hero copy.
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

    // 1. Scroll progress rail along the top edge, linked to the full document scroll.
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
          props = { rotate: [-26 * reverse, 26 * reverse] };
        } else if (kind === 'rise') {
          props = { y: [amp * 1.8, -amp * 1.8] };
        } else if (kind === 'drift') {
          props = { x: [-amp * 2.2, amp * 2.2], y: [-amp * 1.8, amp * 1.8] };
        } else if (kind === 'scale') {
          props = { scale: [1.18, 0.88] };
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

    // Hero stage: the visual rises and tilts hard across the hero scroll distance,
    // and the copy lifts and fades as the next section arrives.
    const hero = root.querySelector<HTMLElement>('.home-hero');
    const heroVisual = hero?.querySelector<HTMLElement>('.hero-visual');
    if (hero && heroVisual) {
      animations.push(
        animate(heroVisual, {
          y: [-24, 120],
          rotate: [-5, 5],
          scale: [1, 0.94],
          ease: 'linear',
          autoplay: onScroll({
            target: hero,
            enter: 'top top',
            leave: 'top bottom',
            sync: 0.8,
          }),
        }),
      );
      const heroCopy = hero.querySelector<HTMLElement>('.hero-copy');
      if (heroCopy) {
        animations.push(
          animate(heroCopy, {
            y: [0, -70],
            opacity: [1, 0.32],
            ease: 'linear',
            autoplay: onScroll({
              target: hero,
              enter: 'top top',
              leave: 'top bottom',
              sync: 0.8,
            }),
          }),
        );
      }
      const heroDots = hero.querySelector<HTMLElement>('.hero-dots');
      if (heroDots) {
        animations.push(
          animate(heroDots, {
            y: [-30, 60],
            ease: 'linear',
            autoplay: onScroll({
              target: hero,
              enter: 'top top',
              leave: 'top bottom',
              sync: 0.6,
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
        const timeline = createTimeline({ defaults: { ease: 'out(5)', duration: 820 } });
        let cursor = 30;
        if (eyebrow) {
          timeline.add(eyebrow, { opacity: [0, 1], x: [-28, 0], duration: 560 }, cursor);
          cursor += 80;
        }
        if (title) {
          timeline.add(
            title,
            { opacity: [0, 1], y: [72, 0], rotate: [1.6, 0], scale: [0.96, 1], duration: 1050 },
            cursor,
          );
          cursor += 210;
        }
        if (lede) {
          timeline.add(lede, { opacity: [0, 1], y: [26, 0], duration: 760 }, cursor);
          cursor += 120;
        }
        if (extras.length > 0) {
          timeline.add(
            extras,
            { opacity: [0, 1], y: [20, 0], duration: 640, delay: stagger(90) },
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
      window.dispatchEvent(new Event('resize'));
    };
    document.fonts?.ready.then(refresh).catch(() => undefined);

    return () => {
      observer?.disconnect();
      animations.forEach((animation) => animation.revert());
    };
  }, [mainRef, progressRef, routeKey]);
}
