import type { Ref } from 'react';

/**
 * FAULTLINE brand colours, lifted from the site CSS tokens in styles.css:
 * --red (#ee4948), --ink (#151514), --cream (#f0ece3).
 */
export const LOGO_COLORS = {
  accent: '#ee4948',
  charcoal: '#151514',
  cream: '#f0ece3',
} as const;

type FaultlineMarkProps = {
  size?: number | string;
  className?: string;
  /** Accessible name. Leave out when the mark sits next to a visible wordmark. */
  title?: string;
  leftRef?: Ref<SVGPathElement>;
  rightRef?: Ref<SVGPathElement>;
};

/**
 * Icon-only mark: a stator block cut cleanly by a stepped fault line.
 * Two solid halves (cream, charcoal) on the accent tile. No text, no gradients.
 */
export function FaultlineMark({
  size = 32,
  className,
  title,
  leftRef,
  rightRef,
}: FaultlineMarkProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <rect width="64" height="64" rx="15" fill={LOGO_COLORS.accent} />
      <path ref={leftRef} d="M19 11h10v17l6 8v17H18l-7-7V18Z" fill={LOGO_COLORS.cream} />
      <path ref={rightRef} d="M33 11h13l7 7v28l-7 7H39V36l-6-8Z" fill={LOGO_COLORS.charcoal} />
    </svg>
  );
}
