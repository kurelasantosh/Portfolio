import React, { useEffect, useState } from 'react';
import { DownloadIcon } from './Icons';

export default function CertModal({ cert, onClose }) {
  const [rendered, setRendered] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (cert) {
      setRendered(true);
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true));
      });
      return () => cancelAnimationFrame(raf);
    }
    setVisible(false);
    const t = setTimeout(() => setRendered(false), 350);
    return () => clearTimeout(t);
  }, [cert]);

  const hasPdf = Boolean(cert && cert.pdfUrl);
  const pdfUrl = hasPdf ? cert.pdfUrl : '';
  const downloadUrl = hasPdf ? `${cert.pdfUrl}?download=1` : '';
  const downloadName = hasPdf ? cert.slug : '';

  return (
    <div
      id="cert-modal"
      className={visible ? 'open' : ''}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 8000,
        display: rendered ? 'flex' : 'none',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: visible ? 1 : 0,
        transition: 'opacity .35s',
      }}
    >
      <div
        id="cert-backdrop"
        style={{ position: 'absolute', inset: 0, background: 'rgba(4,6,13,.85)', backdropFilter: 'blur(16px)' }}
        onClick={onClose}
      />
      <div
        id="cert-box"
        style={{
          position: 'relative',
          zIndex: 1,
          background: 'linear-gradient(145deg,#0d1628,#080f1e)',
          border: '1px solid rgba(0,229,255,.2)',
          borderRadius: '24px',
          padding: '30px',
          maxWidth: '800px',
          width: '90%',
          height: hasPdf ? '85vh' : 'auto',
          boxShadow: '0 40px 100px rgba(0,0,0,.8),0 0 60px rgba(0,229,255,.07)',
          transform: visible ? 'none' : 'scale(.9) translateY(20px)',
          transition: 'transform .4s cubic-bezier(.34,1.2,.64,1)',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        <button
          id="cert-close"
          style={{
            position: 'absolute',
            top: '18px',
            right: '20px',
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            background: 'rgba(255,255,255,.06)',
            border: '1px solid rgba(255,255,255,.07)',
            display: 'grid',
            placeItems: 'center',
            color: '#6a84a0',
            fontSize: '16px',
            transition: 'background .2s,color .2s',
            outline: 'none',
          }}
          onClick={onClose}
        >
          ✕
        </button>
        <div
          style={{
            fontFamily: "'Space Mono',monospace",
            fontSize: '10px',
            letterSpacing: '3px',
            color: 'var(--cyan)',
            textTransform: 'uppercase',
            marginBottom: '-10px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          Certificate Viewer
        </div>
        <h3
          id="cert-modal-title"
          style={{
            fontFamily: "'Syne',sans-serif",
            fontSize: '24px',
            fontWeight: 800,
            letterSpacing: '-0.5px',
            lineHeight: 1.2,
            marginRight: '40px',
            color: 'var(--text)',
          }}
        >
          {cert ? cert.modalTitle || cert.title : 'Certificate Title'}
        </h3>
        {hasPdf ? (
          <div
            id="cert-iframe-wrap"
            style={{
              flex: 1,
              width: '100%',
              borderRadius: '12px',
              overflow: 'hidden',
              border: '1px solid rgba(255,255,255,.07)',
              position: 'relative',
              background: '#04060d',
            }}
          >
            <iframe
              id="cert-iframe"
              src={rendered && pdfUrl ? pdfUrl : undefined}
              title={cert ? cert.title : 'Certificate Preview'}
              style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
            />
          </div>
        ) : (
          <div
            style={{
              padding: '28px',
              borderRadius: '12px',
              border: '1px solid rgba(167,139,250,.22)',
              background: 'rgba(167,139,250,.05)',
              color: 'var(--muted)',
              fontSize: '14px',
              lineHeight: 1.7,
            }}
          >
            <div style={{ color: 'var(--text)', fontWeight: 600, marginBottom: '6px' }}>
              {cert ? cert.issuer : ''}
            </div>
            Verified certification listed on resume. PDF copy has not been attached to the certificates folder yet.
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: hasPdf ? 'space-between' : 'flex-end', alignItems: 'center' }}>
          {hasPdf && (
            <a
              id="cert-download"
              href={downloadUrl}
              download={downloadName}
              className="resume-dl-btn"
              style={{
                padding: '10px 24px',
                background: 'var(--cyan)',
                color: '#000',
                fontFamily: "'Syne',sans-serif",
                fontWeight: 700,
                fontSize: '12px',
                borderRadius: '6px',
                transition: 'transform .2s,box-shadow .3s',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <DownloadIcon style={{ width: '16px', height: '16px' }} />
              Download Certificate
            </a>
          )}
          <button className="btn-o" style={{ padding: '10px 24px', fontSize: '12px' }} onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
