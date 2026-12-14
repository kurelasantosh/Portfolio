import React, { useEffect, useRef } from 'react';
import { initContactCanvas } from '../utils/threeScenes';
import { EmailIcon, PhoneIcon, LinkedInIcon, CodeIcon } from './Icons';

export default function ContactSection({ introDone, profile, onOpenHire }) {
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
          cleanupThree = initContactCanvas(canvasRef.current, secRef.current);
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
    <section id="contact" ref={secRef}>
      <canvas id="contact-canvas" ref={canvasRef} />
      <div className="contact-inner">
        <div className="sec-tag rev" style={{ justifyContent: 'center' }}>
          Let&apos;s Work Together
        </div>
        <h2 className="contact-big rev">
          Got a
          <br />
          <span className="glow-t">project</span>
          <br />
          <span className="outline">in mind?</span>
        </h2>
        <p className="contact-sub-txt rev">
          I&apos;m the <strong style={{ color: 'var(--text)' }}>Founder &amp; CEO at Optvenza Technologies</strong> and a{' '}
          <strong style={{ color: 'var(--text)' }}>Full-Time Full Stack Developer</strong>. Whether you have a project,
          partnership, or engineering opportunity — reach out. Let&apos;s build something great together.
        </p>
        <div className="contact-cards rev">
          <a href={`mailto:${profile.email}`} className="c-card">
            <div className="c-ico2">
              <EmailIcon />
            </div>
            <div>
              <div className="c-lbl">Email</div>
              <div className="c-val">{profile.email}</div>
            </div>
          </a>
          <a href={profile.phoneHref} className="c-card">
            <div className="c-ico2">
              <PhoneIcon />
            </div>
            <div>
              <div className="c-lbl">Phone</div>
              <div className="c-val">{profile.phone}</div>
            </div>
          </a>
          <a
            href={profile.linkedinUrl}
            className="c-card"
            target={profile.linkedinUrl && profile.linkedinUrl !== '#' ? '_blank' : undefined}
            rel={profile.linkedinUrl && profile.linkedinUrl !== '#' ? 'noopener noreferrer' : undefined}
            onClick={(e) => {
              if (!profile.linkedinUrl || profile.linkedinUrl === '#') {
                e.preventDefault();
                onOpenHire();
              }
            }}
          >
            <div className="c-ico2">
              <LinkedInIcon />
            </div>
            <div>
              <div className="c-lbl">LinkedIn</div>
              <div className="c-val">Connect with me ↗</div>
            </div>
          </a>
          <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer" className="c-card">
            <div className="c-ico2">
              <CodeIcon strokeWidth="1.8" />
            </div>
            <div>
              <div className="c-lbl">GitHub</div>
              <div className="c-val">View my code ↗</div>
            </div>
          </a>
        </div>
        <div className="contact-cta-row rev">
          <a href={`mailto:${profile.email}`} className="btn-p">
            Send Me an Email
          </a>
          <button className="btn-o" onClick={onOpenHire}>
            Hire Me →
          </button>
        </div>
      </div>
    </section>
  );
}
