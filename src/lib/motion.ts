export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function isRtl() {
  return typeof document !== 'undefined' && document.documentElement.dir === 'rtl';
}

/** Shared easing set: crisp mechanical deceleration and a soft spring for press / lock-in. */
export const EASE = {
  out: 'out(4)',
  mech: 'out(3)',
  spring: 'out(5)',
  inOut: 'inOut(2)',
} as const;
