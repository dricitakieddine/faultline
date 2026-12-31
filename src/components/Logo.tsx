import type { Ref } from 'react';

type FaultlineMarkProps = {
  size?: number | string;
  className?: string;
  title?: string;
  leftRef?: Ref<SVGPathElement>;
  rightRef?: Ref<SVGPathElement>;
};

/**
 * FAULTLINE brand mark: a vertical fault line stopped by a horizontal safety gate.
 * Single stroke, currentColor. Clear at 16px.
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
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? 'img' : undefined}
      aria-label={title ?? 'FAULTLINE — fault line stopped by safety gate'}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <path d="M19 2 L12 10 L20 15 L15 21" ref={leftRef} />
      <path d="M5 27 H27" ref={rightRef} />
    </svg>
  );
}

FaultlineMark.displayName = 'FaultlineMark';

/**
 * Full logo: mark + wordmark "FAULTLINE".
 */
export function Logo({ size = 28, className }: { size?: number | string; className?: string }) {
  return (
    <a
      className={`logo ${className ?? ''}`}
      href="/"
      aria-label="FAULTLINE home"
    >
      <FaultlineMark size={size} title="FAULTLINE" />
      <span className="fl-wordmark">FAULTLINE</span>
    </a>
  );
}

Logo.displayName = 'Logo';
