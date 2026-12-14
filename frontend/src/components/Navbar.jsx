import React, { useEffect, useState } from 'react';

const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Journey' },
  { id: 'certifications', label: 'Certs' },
  { id: 'resume', label: 'Resume' },
  { id: 'contact', label: 'Contact' },
];

export default function Navbar({ visible, navOpen, onToggleNav, onCloseNav, onOpenHire }) {
  const [activeSection, setActiveSection] = useState('');

  useEffect(() => {
    let rafId = null;

    const updateActive = () => {
      rafId = null;
      let current = '';
      for (const { id } of NAV_ITEMS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= 120 && r.bottom > 120) {
          current = id;
          break;
        }
      }
      setActiveSection((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(updateActive);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    updateActive();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      <nav id="main-nav" className={visible ? 'vis' : ''}>
        <a href="#hero" className="nav-logo" onClick={onCloseNav}>
          KS<span>.</span>
        </a>
        <ul className="nav-links" id="nav-links">
          {NAV_ITEMS.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={activeSection === item.id ? 'active' : ''}
                onClick={onCloseNav}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
        <button className="nav-hire" onClick={onOpenHire}>
          Hire Me →
        </button>
        <button
          id="nav-toggle"
          className={navOpen ? 'open' : ''}
          onClick={onToggleNav}
          aria-label="Toggle menu"
          aria-expanded={navOpen}
        >
          <span />
          <span />
          <span />
        </button>
      </nav>

      <div className={`mobile-nav-drawer ${navOpen ? 'open' : ''}`.trim()} aria-hidden={!navOpen}>
        <ul className="mobile-nav-links">
          {NAV_ITEMS.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={activeSection === item.id ? 'active' : ''}
                onClick={onCloseNav}
              >
                {item.label}
              </a>
            </li>
          ))}
          <li>
            <button
              className="btn-p"
              style={{ marginTop: '20px', width: '200px' }}
              onClick={() => {
                onCloseNav();
                onOpenHire();
              }}
            >
              Hire Me →
            </button>
          </li>
        </ul>
      </div>
    </>
  );
}
