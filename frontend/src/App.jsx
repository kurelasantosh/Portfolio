import React, { useCallback, useEffect, useState } from 'react';
import defaultData from './data/defaultData';
import ScrollProgress from './components/ScrollProgress';
import ClickBurstCanvas from './components/ClickBurstCanvas';
import CustomCursor from './components/CustomCursor';
import HireModal from './components/HireModal';
import IntroOverlay from './components/IntroOverlay';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import AboutSection from './components/AboutSection';
import SkillsSection from './components/SkillsSection';
import ProjectsSection from './components/ProjectsSection';
import ExperienceSection from './components/ExperienceSection';
import CertificationsSection from './components/CertificationsSection';
import ResumeSection from './components/ResumeSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import CertModal from './components/CertModal';

export default function App() {
  const [portfolio, setPortfolio] = useState(defaultData);
  const [introDone, setIntroDone] = useState(false);
  const [hireOpen, setHireOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [activeCert, setActiveCert] = useState(null);

  useEffect(() => {
    let active = true;
    fetch('/api/portfolio')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && data.profile) {
          setPortfolio(data);
        }
      })
      .catch(() => {
        // Keep initial portfolio state if backend is unreachable during standalone preview
      });
    return () => {
      active = false;
    };
  }, []);

  const handleIntroComplete = useCallback(() => {
    setIntroDone(true);
  }, []);

  const openHire = useCallback(() => setHireOpen(true), []);
  const closeHire = useCallback(() => setHireOpen(false), []);
  const toggleNav = useCallback(() => setNavOpen((prev) => !prev), []);
  const closeNav = useCallback(() => setNavOpen(false), []);
  const openCert = useCallback((cert) => setActiveCert(cert), []);
  const closeCert = useCallback(() => setActiveCert(null), []);

  useEffect(() => {
    const locked = hireOpen || Boolean(activeCert) || navOpen;
    document.body.style.overflow = locked ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [hireOpen, activeCert, navOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setHireOpen(false);
        setActiveCert(null);
        setNavOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const revealEls = document.querySelectorAll('.rev,.rev-left,.rev-right,.rev-scale,.tl-item');
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting || e.boundingClientRect.top < window.innerHeight) {
            e.target.classList.add('vis');
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: '0px 0px -24px 0px' }
    );

    revealEls.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [portfolio]);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cleanups = [];

    if (finePointer && !reducedMotion) {
      document.querySelectorAll('.edu-c,.badge-card,.proj-c,.cert-c,.c-card').forEach((card) => {
        let rafId = null;
        let lastEvent = null;

        const applyTilt = () => {
          rafId = null;
          if (!lastEvent) return;
          const r = card.getBoundingClientRect();
          const x = lastEvent.clientX - r.left;
          const y = lastEvent.clientY - r.top;
          const cx2 = r.width / 2 || 1;
          const cy2 = r.height / 2 || 1;
          const rX = (-(y - cy2) / cy2) * 6;
          const rY = ((x - cx2) / cx2) * 6;
          card.style.transform = `perspective(800px) rotateX(${rX.toFixed(2)}deg) rotateY(${rY.toFixed(2)}deg) translate3d(0, -2px, 6px)`;
        };

        const onMove = (e) => {
          lastEvent = e;
          if (rafId === null) {
            rafId = requestAnimationFrame(applyTilt);
          }
        };

        const onLeave = () => {
          lastEvent = null;
          if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
          }
          card.style.transform = '';
        };

        card.addEventListener('mousemove', onMove, { passive: true });
        card.addEventListener('mouseleave', onLeave);
        cleanups.push(() => {
          if (rafId !== null) cancelAnimationFrame(rafId);
          card.removeEventListener('mousemove', onMove);
          card.removeEventListener('mouseleave', onLeave);
        });
      });

      document.querySelectorAll('.btn-p,.btn-o,.nav-hire').forEach((btn) => {
        let rafId = null;
        let lastEvent = null;

        const applyMagnetic = () => {
          rafId = null;
          if (!lastEvent) return;
          const r = btn.getBoundingClientRect();
          const tx = (lastEvent.clientX - r.left - r.width / 2) * 0.14;
          const ty = (lastEvent.clientY - r.top - r.height / 2) * 0.18;
          btn.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
        };

        const onMove = (e) => {
          lastEvent = e;
          if (rafId === null) {
            rafId = requestAnimationFrame(applyMagnetic);
          }
        };

        const onLeave = () => {
          lastEvent = null;
          if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
          }
          btn.style.transform = '';
        };

        btn.addEventListener('mousemove', onMove, { passive: true });
        btn.addEventListener('mouseleave', onLeave);
        cleanups.push(() => {
          if (rafId !== null) cancelAnimationFrame(rafId);
          btn.removeEventListener('mousemove', onMove);
          btn.removeEventListener('mouseleave', onLeave);
        });
      });
    }

    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      const onClick = (e) => {
        const href = a.getAttribute('href');
        if (!href || href === '#') return;
        const t = document.querySelector(href);
        if (t) {
          e.preventDefault();
          t.scrollIntoView({ behavior: 'smooth' });
        }
      };
      a.addEventListener('click', onClick);
      cleanups.push(() => a.removeEventListener('click', onClick));
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [portfolio]);

  return (
    <>
      <ScrollProgress />
      <ClickBurstCanvas />
      <CustomCursor />

      <HireModal isOpen={hireOpen} onClose={closeHire} profile={portfolio.profile} />

      <IntroOverlay onIntroComplete={handleIntroComplete} />

      <Navbar
        visible={introDone}
        navOpen={navOpen}
        onToggleNav={toggleNav}
        onCloseNav={closeNav}
        onOpenHire={openHire}
      />

      <HeroSection introDone={introDone} profile={portfolio.profile} onOpenHire={openHire} />

      <AboutSection introDone={introDone} profile={portfolio.profile} education={portfolio.education} />

      <SkillsSection
        introDone={introDone}
        skillBars={portfolio.skillBars}
        skillGroups={portfolio.skillGroups}
      />

      <ProjectsSection introDone={introDone} projects={portfolio.projects} />

      <ExperienceSection introDone={introDone} experience={portfolio.experience} />

      <CertificationsSection
        introDone={introDone}
        certifications={portfolio.certifications}
        onOpenCert={openCert}
      />

      <ResumeSection introDone={introDone} profile={portfolio.profile} />

      <ContactSection introDone={introDone} profile={portfolio.profile} onOpenHire={openHire} />

      <Footer />

      <CertModal cert={activeCert} onClose={closeCert} />
    </>
  );
}
