import React, { useEffect, useRef } from 'react';
import { initAboutCanvas } from '../utils/threeScenes';
import { LocationIcon, PhoneIcon, EmailIcon, GradCapIcon } from './Icons';

export default function AboutSection({ introDone, profile, education }) {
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
          cleanupThree = initAboutCanvas(canvasRef.current, secRef.current);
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
    <section id="about" ref={secRef}>
      <canvas
        id="about-canvas"
        ref={canvasRef}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0, opacity: 0.35 }}
      />
      <div className="about-wrap">
        <div className="rev-left">
          <div className="sec-tag">About Me</div>
          <h2 className="sec-title" style={{ marginBottom: '28px' }}>
            Building the
            <br />
            <span className="dim">full picture.</span>
          </h2>
          <p className="about-p">
            I&apos;m <strong>Kurela Santosh</strong>, <strong>Founder &amp; CEO at Optvenza Technologies</strong> and a
            full-time <strong>Full Stack Developer</strong> (B.Tech CSE AI&amp;ML, 2026). I build complete web
            applications end-to-end — from RESTful APIs and MongoDB databases to beautiful, animated React frontends.
          </p>
          <p className="about-p">
            My strength is <strong>connecting both ends</strong> of the stack — designing the UX in Figma, building the
            backend in Node.js, structuring data in MongoDB, and shipping a polished React frontend. I also apply{' '}
            <strong>AI/ML</strong> skills to real-world projects like face recognition systems.
          </p>
          <p className="about-p">
            After completing my <strong>Marketing &amp; Technical Support</strong> role at{' '}
            <strong>Spheronix Technologies Pvt. Ltd.</strong> at the start of November 2026, I transitioned full-time
            into leading <strong>Optvenza Technologies</strong> — delivering scalable software products, full-stack
            platforms, and client-focused technical solutions.
          </p>
          <div className="info-list">
            <div className="info-row">
              <div className="info-ico">
                <LocationIcon />
              </div>
              <div>
                <div className="info-key">Location</div>
                <div className="info-val">{profile.location}</div>
              </div>
            </div>
            <div className="info-row">
              <div className="info-ico">
                <PhoneIcon />
              </div>
              <div>
                <div className="info-key">Phone</div>
                <div className="info-val">{profile.phone}</div>
              </div>
            </div>
            <div className="info-row">
              <div className="info-ico">
                <EmailIcon />
              </div>
              <div>
                <div className="info-key">Email</div>
                <div className="info-val">
                  <a href={`mailto:${profile.email}`} style={{ color: 'var(--cyan)' }}>
                    {profile.email}
                  </a>
                </div>
              </div>
            </div>
            <div className="info-row">
              <div className="info-ico">
                <GradCapIcon />
              </div>
              <div>
                <div className="info-key">Degree</div>
                <div className="info-val">{profile.degree}</div>
              </div>
            </div>
          </div>
        </div>
        <div className="rev-right" style={{ transitionDelay: '.2s' }}>
          <div className="sec-tag">Education</div>
          <div className="edu-wrap">
            {education.map((edu) => (
              <div
                className="edu-c"
                key={edu.degree}
                style={edu.delay ? { transitionDelay: edu.delay } : undefined}
              >
                <div className="edu-yr">{edu.year}</div>
                <div className="edu-deg">{edu.degree}</div>
                <div className="edu-sch">{edu.school}</div>
                <div className="edu-grd">{edu.grade}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
