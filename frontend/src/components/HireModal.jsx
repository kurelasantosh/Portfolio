import React from 'react';
import { EmailIcon, PhoneIcon, LinkedInIcon } from './Icons';

export default function HireModal({ isOpen, onClose, profile }) {
  return (
    <div id="hire-modal" className={isOpen ? 'open' : ''}>
      <div id="hire-backdrop" onClick={onClose} />
      <div id="hire-box">
        <button id="hire-close" onClick={onClose}>
          ✕
        </button>
        <div className="hire-tag">Let&apos;s Connect</div>
        <div className="hire-title">
          Get in touch
          <br />
          with Santosh.
        </div>
        <div className="hire-sub">
          Founder &amp; CEO at Optvenza Technologies &amp; Full-Time Full Stack Developer. Reach out — let&apos;s build something great together.
        </div>
        <div className="hire-links">
          <a href={`mailto:${profile.email}`} className="hire-link">
            <div className="hire-link-ico">
              <EmailIcon />
            </div>
            <div className="hire-link-info">
              <div className="hl-label">Email</div>
              <div className="hl-val">{profile.email}</div>
            </div>
          </a>
          <a href={profile.phoneHref} className="hire-link">
            <div className="hire-link-ico">
              <PhoneIcon />
            </div>
            <div className="hire-link-info">
              <div className="hl-label">Phone</div>
              <div className="hl-val">{profile.phone}</div>
            </div>
          </a>
          <a
            href={profile.linkedinUrl}
            className="hire-link"
            target={profile.linkedinUrl && profile.linkedinUrl !== '#' ? '_blank' : undefined}
            rel={profile.linkedinUrl && profile.linkedinUrl !== '#' ? 'noopener noreferrer' : undefined}
            onClick={(e) => {
              if (!profile.linkedinUrl || profile.linkedinUrl === '#') {
                e.preventDefault();
              }
            }}
          >
            <div className="hire-link-ico">
              <LinkedInIcon />
            </div>
            <div className="hire-link-info">
              <div className="hl-label">LinkedIn</div>
              <div className="hl-val">Connect with me →</div>
            </div>
          </a>
        </div>
        <div className="hire-avail">
          <div className="hire-avail-dot" />
          OPTVENZA TECHNOLOGIES · FULL-TIME
        </div>
      </div>
    </div>
  );
}
