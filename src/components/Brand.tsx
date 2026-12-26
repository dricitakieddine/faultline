import { useRef } from 'react';
import { animate } from 'animejs';
import { Link } from '../router';
import { prefersReducedMotion } from '../lib/motion';
import { FaultlineMark } from './Logo';

export function Brand({ onClick }: { onClick?: () => void }) {
  const leftRef = useRef<SVGPathElement>(null);
  const rightRef = useRef<SVGPathElement>(null);
  const split = useRef(false);

  /** Subtle fault slip on hover or keyboard focus. Transform only, so nothing shifts. */
  const setSplit = (open: boolean) => {
    if (split.current === open) return;
    split.current = open;
    if (prefersReducedMotion()) return;
    const left = leftRef.current;
    const right = rightRef.current;
    if (!left || !right) return;
    const duration = open ? 240 : 400;
    const ease = open ? 'out(3)' : 'out(4)';
    animate(left, { x: open ? -1.8 : 0, y: open ? 1.2 : 0, duration, ease });
    animate(right, { x: open ? 1.8 : 0, y: open ? -1.2 : 0, duration, ease });
  };

  return (
    <Link
      to="/"
      className="brand"
      aria-label="FAULTLINE home"
      onClick={onClick}
      onPointerEnter={() => setSplit(true)}
      onPointerLeave={() => setSplit(false)}
      onFocus={() => setSplit(true)}
      onBlur={() => setSplit(false)}
    >
      <span className="brand-mark">
        <FaultlineMark size={36} leftRef={leftRef} rightRef={rightRef} />
      </span>
      <span className="brand-word">FAULTLINE</span>
    </Link>
  );
}
