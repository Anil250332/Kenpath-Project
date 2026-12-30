import { useEffect, useRef, useState } from 'react';
import { ArrowRight, BarChart3, ClipboardList, Layers, Menu, X } from 'lucide-react';
import RollingNavLabel from '../../components/RollingNavLabel';
import SweetyMark from '../../components/SweetyMark';

const sections = [
  { href: '#daily-log', label: 'Daily log', icon: ClipboardList },
  { href: '#how-it-works', label: 'How it works', icon: Layers },
  { href: '#features', label: 'Reports', icon: BarChart3 },
];

export function LandingNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const menuToggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const updateNavbar = () => setCompact(window.scrollY > 24);
    updateNavbar();
    window.addEventListener('scroll', updateNavbar, { passive: true });
    return () => window.removeEventListener('scroll', updateNavbar);
  }, []);

  return (
    <header
      className="site-nav landing-frame"
      data-compact={compact || undefined}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && menuOpen) {
          setMenuOpen(false);
          menuToggle.current?.focus();
        }
      }}
    >
      <div className="sweety-nav-panel site-nav-panel">
        <a href="#top" className="sweety-nav-brand" onClick={() => setMenuOpen(false)}>
          <SweetyMark />
          <strong>Sweety</strong>
        </a>

        <div id="site-nav-menu" className={'site-nav-menu' + (menuOpen ? ' is-open' : '')}>
          <nav className="sweety-nav-links site-nav-links" aria-label="Platform">
            {sections.map(({ href, label, icon: Icon }) => (
              <a className="sweety-nav-link" key={href} href={href} onClick={() => setMenuOpen(false)}>
                <Icon size={17} aria-hidden="true" />
                <RollingNavLabel>{label}</RollingNavLabel>
              </a>
            ))}
          </nav>
          <div className="site-nav-actions">
            <a className="sweety-nav-link" href="#/login"><RollingNavLabel>Log in</RollingNavLabel></a>
            <a className="sweety-nav-link sweety-nav-primary" href="#/signup">
              <RollingNavLabel>Sign up</RollingNavLabel> <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>

        <button
          type="button"
          ref={menuToggle}
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-controls="site-nav-menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
          className="sweety-nav-link site-nav-toggle"
        >
          {menuOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
        </button>
      </div>
    </header>
  );
}
