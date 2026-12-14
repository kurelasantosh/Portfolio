import React, { useEffect, useMemo, useRef } from 'react';
import { initHeroCanvas } from '../utils/threeScenes';

const FLOATING_SKILLS = [
  'React',
  'Node.js',
  'MongoDB',
  'Express',
  'FastAPI',
  'JavaScript',
  'Python',
  'CSS3',
  'UI/UX',
  'Cloud',
];

export default function HeroSection({ introDone, profile, onOpenHire }) {
  const secRef = useRef(null);
  const canvasRef = useRef(null);
  const heroLeftRef = useRef(null);

  const floatingItems = useMemo(
    () =>
      FLOATING_SKILLS.map((skill, idx) => ({
        skill,
        left: `${6 + ((idx * 9.3) % 86)}%`,
        top: `${62 + ((idx * 7) % 28)}%`,
        delay: `${(idx * 0.7) % 5}s`,
        duration: `${7 + (idx % 4) * 1.5}s`,
        opacity: 0.14 + (idx % 3) * 0.06,
        fontSize: `${10 + (idx % 3)}px`,
      })),
    []
  );

  useEffect(() => {
    if (!introDone) return undefined;
    return initHeroCanvas(canvasRef.current, secRef.current);
  }, [introDone]);

  useEffect(() => {
    let rafId = null;
    const updateParallax = () => {
      rafId = null;
      if (!heroLeftRef.current) return;
      if (window.innerWidth <= 1000) {
        heroLeftRef.current.style.transform = '';
        return;
      }
      if (window.scrollY < window.innerHeight) {
        heroLeftRef.current.style.transform = `translate3d(0, ${window.scrollY * 0.06}px, 0)`;
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(updateParallax);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section id="hero" ref={secRef} className={introDone ? 'hero-ready' : ''}>
      <canvas id="hero-canvas" ref={canvasRef} />
      <div className="hero-grid" />
      <div className="hero-glow-orb hgo-1" />
      <div className="hero-glow-orb hgo-2" />
      <div className="hero-glow-orb hgo-3" />

      {floatingItems.map((item) => (
        <div
          key={item.skill}
          className="hero-float-item"
          style={{
            left: item.left,
            top: item.top,
            animationDelay: item.delay,
            animationDuration: item.duration,
            opacity: item.opacity,
            fontSize: item.fontSize,
          }}
        >
          {item.skill}
        </div>
      ))}

      <div className="hero-l" ref={heroLeftRef}>
        <div className="hero-badge">{profile.badge}</div>
        <div className="fsd-heading">
          <span className="fsd-highlight">{profile.role}</span>
        </div>
        <h1 className="hero-name">
          <span className="n3d" style={{ color: 'var(--cyan)' }}>
            {profile.firstName}
          </span>
          <br />
          <span className="outline n3d">{profile.lastName}</span>
        </h1>
        <div className="hero-role-strip">
          <span className="role-pill main">Founder &amp; CEO · Optvenza Technologies</span>
          <span
            className="role-pill main"
            style={{
              background: 'rgba(167,139,250,.1)',
              borderColor: 'rgba(167,139,250,.35)',
              color: 'var(--purple)',
            }}
          >
            Full-Time Full Stack Developer
          </span>
        </div>
        <div className="hero-skills-grid">
          <div className="hero-skill-item">Full Stack Development</div>
          <div className="hero-skill-item">Backend APIs</div>
          <div className="hero-skill-item">Databases &amp; Cloud</div>
        </div>
        <p className="hero-desc">
          <strong>Founder &amp; CEO at Optvenza Technologies</strong> &amp; <strong>Full-Time Full Stack Developer</strong>{' '}
          (B.Tech CSE AI&amp;ML, 2026). Building complete, scalable web applications — from powerful APIs to
          responsive frontends.
        </p>
        <div className="hero-cta">
          <a href="#projects" className="btn-p">
            View My Work
          </a>
          <button className="btn-o" onClick={onOpenHire}>
            Hire Me →
          </button>
          <a href="#resume" className="btn-o">
            Download CV
          </a>
        </div>
      </div>

      <div className="hero-r">
        <div className="photo-card">
          <div className="photo-frame">
            <img src={profile.photoUrl} alt="Kurela Santosh — Founder & CEO at Optvenza Technologies" />
            <div className="photo-scan" />
            <div className="photo-corner pc-tl" />
            <div className="photo-corner pc-tr" />
            <div className="photo-corner pc-bl" />
            <div className="photo-corner pc-br" />
            <div className="photo-overlay">
              <div className="photo-fsd-badge">FOUNDER &amp; CEO · OPTVENZA</div>
              <div className="photo-name-tag">{profile.fullName}</div>
              <div className="photo-role-tag" style={{ color: 'var(--cyan)' }}>
                NODE.JS · REACT · MONGODB · AI/ML
              </div>
            </div>
          </div>
        </div>
        <div className="badge-row">
          {profile.badges.map((b) => (
            <div className="badge-card" key={b.label}>
              <div className="badge-num">{b.num}</div>
              <div className="badge-lbl">{b.label}</div>
            </div>
          ))}
        </div>
        <div>
          <span className="avail-pill">
            <span className="blink" />
            FULL-TIME · FOUNDER &amp; CEO
          </span>
        </div>
      </div>

      <div className="scroll-hint">
        <div className="scroll-line" />
        SCROLL TO EXPLORE
      </div>
    </section>
  );
}
