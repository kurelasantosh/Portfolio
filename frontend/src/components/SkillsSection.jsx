import React, { useEffect, useRef } from 'react';
import { initSkillsCanvas } from '../utils/threeScenes';
import { CodeIcon, ServerIcon, PenIcon, GlobeIcon, ChatIcon, CpuIcon, CloudIcon, ShieldCheckIcon } from './Icons';

function renderGroupIcon(icon) {
  switch (icon) {
    case 'server':
      return <ServerIcon />;
    case 'pen':
      return <PenIcon />;
    case 'globe':
      return <GlobeIcon r={9} strokeWidth="1.5" />;
    case 'chat':
      return <ChatIcon />;
    case 'cpu':
      return <CpuIcon />;
    case 'cloud':
      return <CloudIcon />;
    case 'shield':
      return <ShieldCheckIcon />;
    case 'code':
    default:
      return <CodeIcon strokeWidth="1.5" />;
  }
}

export default function SkillsSection({ introDone, skillBars, skillGroups }) {
  const secRef = useRef(null);
  const canvasRef = useRef(null);
  const sbarWrapRef = useRef(null);

  useEffect(() => {
    if (!introDone || !secRef.current) return undefined;
    let cleanupThree = () => {};
    let loaded = false;

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loaded) {
          loaded = true;
          cleanupThree = initSkillsCanvas(canvasRef.current, secRef.current);
          obs.disconnect();
        }
      },
      { root: null, rootMargin: '300px 0px', threshold: 0 }
    );
    obs.observe(secRef.current);

    return () => {
      obs.disconnect();
      cleanupThree();
    };
  }, [introDone]);

  useEffect(() => {
    const sw = sbarWrapRef.current;
    if (!sw) return undefined;

    const timeouts = [];
    const sbo = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.querySelectorAll('.sbar-fill[data-w]').forEach((b, i) => {
            const t = setTimeout(() => {
              b.style.width = `${b.dataset.w}%`;
            }, i * 120);
            timeouts.push(t);
          });
          sbo.unobserve(e.target);
        });
      },
      { threshold: 0.2 }
    );
    sbo.observe(sw);

    return () => {
      sbo.disconnect();
      timeouts.forEach((t) => clearTimeout(t));
    };
  }, [skillBars]);

  return (
    <section id="skills" ref={secRef}>
      <canvas
        id="skills-canvas"
        ref={canvasRef}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0, opacity: 0.35 }}
      />
      <div className="sec-tag rev">What I Work With</div>
      <h2 className="sec-title rev">
        My <span className="dim">Full Stack</span> Toolkit.
      </h2>
      <div className="sbar-wrap rev" id="sbar-wrap" ref={sbarWrapRef}>
        {skillBars.map((bar) => (
          <div className="sbar" key={bar.name}>
            <div className="sbar-head">
              <span className="sbar-name">{bar.name}</span>
              <span className="sbar-pct">{bar.pct}%</span>
            </div>
            <div className="sbar-track">
              <div className={`sbar-fill ${bar.colorClass}`} data-w={bar.pct} />
            </div>
          </div>
        ))}
      </div>
      <div className="skills-grid">
        {skillGroups.map((group) => (
          <div className="sk-group rev" key={group.title} style={{ transitionDelay: group.delay }}>
            <div className="sk-ico">{renderGroupIcon(group.icon)}</div>
            <div className="sk-title">{group.title}</div>
            <div className="sk-tags">
              {group.tags.map((tag) => (
                <span className={`sk-tag ${tag.hi ? 'hi' : ''}`.trim()} key={tag.label}>
                  {tag.label}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
