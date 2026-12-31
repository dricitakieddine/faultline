import { useEffect, useState } from 'react';
import { Link, useRouter } from '../router';
import { Brand } from './Brand';
import { ArrowUpRight, Close, Menu } from './Icons';
import { useSlidingPill } from '../hooks/useSlidingPill';

const links = [
  { label: 'Workbench', to: '/workbench' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'FAQ', to: '/pricing#faq' },
  { label: 'Submit', to: '/submit' },
];

const mobileLinks = [
  { label: 'Workbench', to: '/workbench' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'FAQ', to: '/pricing#faq' },
  { label: 'Pilot', to: '/pilot' },
  { label: 'Submit', to: '/submit' },
];

type Dir = 'ltr' | 'rtl';

export function Nav({
  dir,
  onDirChange,
}: {
  dir: Dir;
  onDirChange: (dir: Dir) => void;
}) {
  const { pathname, search, hash } = useRouter();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isActive = (to: string) => {
    if (to === '/pricing#faq') return pathname === '/pricing' && hash === '#faq';
    if (to === '/pricing') return pathname === '/pricing' && hash !== '#faq';
    return pathname === to;
  };

  const activeTo = links.find((link) => isActive(link.to))?.to ?? 'none';
  const { containerRef, pillRef } = useSlidingPill<HTMLDivElement>(activeTo);
  const {
    containerRef: dirRef,
    pillRef: dirPillRef,
  } = useSlidingPill<HTMLDivElement>(`dir-${dir}`);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname, search, hash]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <header className={`nav ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}>
      <div className="container nav-inner">
        <Brand onClick={() => setOpen(false)} />

        <nav className="nav-links" aria-label="Main navigation" ref={containerRef}>
          <span className="nav-pill" ref={pillRef} aria-hidden="true" />
          {links.map((link) => {
            const active = isActive(link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                className={active ? 'is-active' : ''}
                aria-current={active ? 'page' : undefined}
                data-pill-active={active ? 'true' : 'false'}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="nav-actions">
          <div
            className="dir-toggle pill-track"
            role="group"
            aria-label="Layout direction"
            ref={dirRef}
          >
            <span className="toggle-pill" ref={dirPillRef} aria-hidden="true" />
            <button
              type="button"
              className={dir === 'ltr' ? 'is-active' : ''}
              aria-pressed={dir === 'ltr'}
              data-pill-active={dir === 'ltr' ? 'true' : 'false'}
              title="Left-to-right layout"
              onClick={() => onDirChange('ltr')}
            >
              EN
            </button>
            <button
              type="button"
              className={dir === 'rtl' ? 'is-active' : ''}
              aria-pressed={dir === 'rtl'}
              data-pill-active={dir === 'rtl' ? 'true' : 'false'}
              title="Right-to-left (Arabic) layout"
              onClick={() => onDirChange('rtl')}
            >
              AR
            </button>
          </div>

          <Link to="/pilot" className="btn btn-primary btn-sm nav-cta">
            Book a 14-Day Audit
            <ArrowUpRight size={15} />
          </Link>

          <button
            type="button"
            className="nav-burger"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <Close size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="mobile-menu" id="mobile-menu">
          <nav className="mobile-links" aria-label="Mobile navigation">
            {mobileLinks.map((link, index) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                style={{ animationDelay: `${index * 45 + 40}ms` }}
              >
                <span className="mobile-index">0{index + 1}</span>
                {link.label}
                <ArrowUpRight size={22} />
              </Link>
            ))}
          </nav>
          <div className="mobile-menu-foot">
            <Link to="/pilot" className="btn btn-primary btn-block" onClick={() => setOpen(false)}>
              Book a 14-Day Audit
              <ArrowUpRight size={16} />
            </Link>
            <p>Prepared cases · 7 criteria · EN / FR / AR</p>
          </div>
        </div>
      )}
    </header>
  );
}
