import React, { useEffect, useRef } from 'react';
import { initCertificationsCanvas } from '../utils/threeScenes';
import { GlobeIcon, GearIcon, GradCapIcon, CodeIcon } from './Icons';

function renderCertIcon(icon) {
  switch (icon) {
    case 'gear':
      return <GearIcon />;
    case 'grad':
      return <GradCapIcon />;
    case 'code':
      return <CodeIcon strokeWidth="1.6" />;
    case 'globe':
    default:
      return <GlobeIcon r={10} strokeWidth="1.6" />;
  }
}

export default function CertificationsSection({ introDone, certifications, onOpenCert }) {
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
          cleanupThree = initCertificationsCanvas(canvasRef.current, secRef.current);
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
    <section id="certifications" ref={secRef}>
      <canvas
        id="certifications-canvas"
        ref={canvasRef}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0, opacity: 0.35 }}
      />
      <div className="sec-tag rev">Achievements</div>
      <h2 className="sec-title rev">Certifications.</h2>
      <div className="cert-grid">
        {certifications.map((cert) => (
          <div
            className="cert-c rev-scale"
            key={cert.slug}
            style={cert.delay ? { transitionDelay: cert.delay } : undefined}
            onClick={() => onOpenCert(cert)}
          >
            <div className="cert-ico">{renderCertIcon(cert.icon)}</div>
            <div>
              <div className="cert-title">{cert.title}</div>
              <div className="cert-iss">{cert.issuer}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
