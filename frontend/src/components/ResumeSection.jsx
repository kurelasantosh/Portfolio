import React, { useEffect, useRef } from 'react';
import { initResumeCanvas } from '../utils/threeScenes';
import { DownloadIcon } from './Icons';

export default function ResumeSection({ introDone, profile }) {
  const secRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!introDone || !secRef.current) return undefined;
    let cleanupThree = () => { };
    let loaded = false;

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loaded) {
          loaded = true;
          cleanupThree = initResumeCanvas(canvasRef.current, secRef.current);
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
    <section id="resume" ref={secRef}>
      <canvas
        id="resume-canvas"
        ref={canvasRef}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0, opacity: 0.45 }}
      />
      <div className="sec-tag rev">Download &amp; View</div>
      <h2 className="sec-title rev">
        My <span className="dim">Resume.</span>
      </h2>
      <div className="resume-wrap">
        <div className="resume-info rev-left">
          <h3>
            {profile.fullName}
            <br />
            <span style={{ color: 'var(--cyan)' }}>{profile.role}</span>
          </h3>
          <p>
            Founder &amp; CEO of Optvenza Technologies and Full-Time Full Stack Developer (B.Tech CSE AI &amp; ML, 2026)
            with hands-on experience in React, Node.js, MongoDB, Python, and UI/UX design. Built and shipped
            real-world projects including a full-stack EdTech platform and an AI-powered face recognition system.
          </p>
          <a
            href={`${profile.resumeUrl}?download=1`}
            download={profile.resumeFileName}
            className="resume-dl-btn"
          >
            <DownloadIcon />
            Download Resume PDF
          </a>
        </div>
        <div className="resume-preview-wrap rev-right">
          <div className="resume-preview-header">
            <div className="resume-preview-dots">
              <div className="rp-dot" />
              <div className="rp-dot" />
              <div className="rp-dot" />
            </div>
            <div className="resume-preview-title">{profile.resumeFileName}</div>
            <div style={{ fontFamily: "'Space Mono',monospace", fontSize: '10px', color: 'var(--muted)' }}>PDF</div>
          </div>
          <div className="resume-iframe-wrap">
            <iframe src={`${profile.resumeUrl}#toolbar=0&navpanes=0`} title="Kurela Santosh Resume" />
          </div>
        </div>
      </div>
    </section>
  );
}
