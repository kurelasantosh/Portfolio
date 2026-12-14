import React, { useEffect, useRef } from 'react';
import { initExperienceCanvas } from '../utils/threeScenes';

export default function ExperienceSection({ introDone, experience }) {
  const secRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!introDone || !secRef.current) return undefined;
    let cleanupThree = () => {};
    let loaded = false;

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loaded) {
          loaded = true;
          cleanupThree = initExperienceCanvas(canvasRef.current, secRef.current);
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

  return (
    <section id="experience" ref={secRef}>
      <canvas
        id="experience-canvas"
        ref={canvasRef}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0, opacity: 0.35 }}
      />
      <div className="sec-tag rev">Journey</div>
      <h2 className="sec-title rev">
        My <span className="dim">Timeline.</span>
      </h2>
      <div className="timeline">
        {experience.map((item) => (
          <div
            className="tl-item"
            key={`${item.year}-${item.role}`}
            style={item.delay ? { transitionDelay: item.delay } : undefined}
          >
            <div className="tl-dot" style={{ background: item.color, boxShadow: `0 0 14px ${item.shadow}` }} />
            <div className="tl-yr" style={{ color: item.color }}>
              {item.year}
            </div>
            <div className="tl-role">{item.role}</div>
            <div className="tl-org">{item.org}</div>
            <p className="tl-desc">
              {item.descriptionParts.map((part, idx) =>
                part.bold ? <strong key={idx}>{part.text}</strong> : <React.Fragment key={idx}>{part.text}</React.Fragment>
              )}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
