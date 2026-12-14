import React, { useEffect, useRef, useState } from 'react';
import { initIntroCanvas } from '../utils/threeScenes';

export default function IntroOverlay({ onIntroComplete }) {
  const canvasRef = useRef(null);
  const barRef = useRef(null);
  const pctRef = useRef(null);
  const completedRef = useRef(false);

  const [ksOn, setKsOn] = useState(false);
  const [nmOn, setNmOn] = useState(false);
  const [roleOn, setRoleOn] = useState(false);
  const [barOn, setBarOn] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const cleanupThree = initIntroCanvas(canvasRef.current);

    let rafProgress = null;
    let t6 = null;
    const start = performance.now();
    const duration = 1800;

    const finishIntro = () => {
      if (completedRef.current) return;
      completedRef.current = true;
      if (rafProgress) cancelAnimationFrame(rafProgress);
      if (barRef.current) barRef.current.style.width = '100%';
      if (pctRef.current) pctRef.current.textContent = '100%';
      setExiting(true);
      cleanupThree();
      onIntroComplete();
      t6 = setTimeout(() => setGone(true), 900);
    };

    const tickProgress = (now) => {
      if (completedRef.current) return;
      const elapsed = Math.max(0, now - start - 350);
      const ratio = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - ratio, 2);
      const pct = Math.floor(eased * 100);
      if (barRef.current) barRef.current.style.width = `${pct}%`;
      if (pctRef.current) pctRef.current.textContent = `${pct}%`;
      if (ratio < 1) {
        rafProgress = requestAnimationFrame(tickProgress);
      }
    };

    const t1 = setTimeout(() => setKsOn(true), 120);
    const t2 = setTimeout(() => setNmOn(true), 450);
    const t3 = setTimeout(() => setRoleOn(true), 700);
    const t4 = setTimeout(() => {
      setBarOn(true);
      rafProgress = requestAnimationFrame(tickProgress);
    }, 350);
    const t5 = setTimeout(finishIntro, 2300);

    const onKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        finishIntro();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      if (rafProgress) cancelAnimationFrame(rafProgress);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(t5);
      if (t6) clearTimeout(t6);
      window.removeEventListener('keydown', onKeyDown);
      cleanupThree();
    };
  }, [onIntroComplete]);

  if (gone) return null;

  return (
    <div id="intro" className={exiting ? 'exit' : ''}>
      <canvas id="intro-canvas" ref={canvasRef} />
      <div
        className="intro-orb"
        style={{
          width: '440px',
          height: '440px',
          background: 'radial-gradient(circle, rgba(0,229,255,.16) 0%, transparent 70%)',
          top: '-100px',
          left: '-100px',
          animationDuration: '8s',
        }}
      />
      <div
        className="intro-orb"
        style={{
          width: '340px',
          height: '340px',
          background: 'radial-gradient(circle, rgba(167,139,250,.14) 0%, transparent 70%)',
          bottom: '-80px',
          right: '-80px',
          animationDuration: '11s',
          animationDelay: '-4s',
        }}
      />
      <div
        className="intro-orb"
        style={{
          width: '260px',
          height: '260px',
          background: 'radial-gradient(circle, rgba(255,107,53,.11) 0%, transparent 70%)',
          top: '30%',
          right: '20%',
          animationDuration: '7s',
          animationDelay: '-2s',
        }}
      />
      <div id="intro-inner">
        <div id="intro-ks" className={ksOn ? 'on' : ''}>
          <span className="ik">K</span>
          <span className="is">S</span>
        </div>
        <div id="intro-nm" className={nmOn ? 'on' : ''}>
          KURELA &nbsp; SANTOSH
        </div>
        <div id="intro-role" className={roleOn ? 'on' : ''}>
          FOUNDER &amp; CEO · FULL STACK DEVELOPER
        </div>
        <div id="intro-bar-w" className={barOn ? 'on' : ''}>
          <div id="intro-bar" ref={barRef} />
        </div>
        <div id="intro-pct" className={barOn ? 'on' : ''} ref={pctRef}>
          0%
        </div>
      </div>
    </div>
  );
}
