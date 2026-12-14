const express = require('express');
const fs = require('fs');
const path = require('path');
const portfolioData = require('../data/portfolioData');

const router = express.Router();

const CERTIFICATES_DIR = path.resolve(__dirname, '..', '..', 'certifiactes');
const ASSETS_DIR = path.resolve(__dirname, '..', 'assets');
const RESUME_FILE = 'Santosh Resume Spheronix.pdf';

/**
 * Health check endpoint for backend service verification.
 */
router.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'portfolio-backend' });
});

function serializeCertifications() {
  return portfolioData.certifications.map(({ fileName, ...cert }) => ({
    ...cert,
    pdfUrl: fileName ? `/api/certificates/${cert.slug}` : null,
  }));
}

/**
 * Full portfolio payload consumed by the React frontend.
 */
router.get('/portfolio', (_req, res) => {
  res.json({
    ...portfolioData,
    certifications: serializeCertifications(),
  });
});

/**
 * List available certifications with their API URLs.
 */
router.get('/certificates', (_req, res) => {
  res.json(serializeCertifications());
});

/**
 * Stream a certificate PDF by slug or exact filename from the certificates directory.
 */
router.get('/certificates/:slug', (req, res) => {
  const { slug } = req.params;
  const cert = portfolioData.certifications.find(
    (c) => c.fileName && (c.slug === slug || c.fileName === slug)
  );

  if (!cert) {
    return res.status(404).json({ error: 'Certificate not found' });
  }

  const filePath = path.resolve(CERTIFICATES_DIR, cert.fileName);
  if (!filePath.startsWith(CERTIFICATES_DIR) || !fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'Certificate file missing' });
  }

  const isDownload = req.query.download === '1';
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `${isDownload ? 'attachment' : 'inline'}; filename="${cert.slug}"`
  );
  return res.sendFile(filePath);
});

/**
 * Stream or download the resume PDF.
 */
router.get('/resume', (req, res) => {
  const filePath = path.resolve(CERTIFICATES_DIR, RESUME_FILE);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'Resume file missing' });
  }

  const isDownload = req.query.download === '1';
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `${isDownload ? 'attachment' : 'inline'}; filename="${portfolioData.profile.resumeFileName}"`
  );
  return res.sendFile(filePath);
});

/**
 * Serve the extracted profile portrait image.
 */
router.get('/profile-image', (_req, res) => {
  const imagePath = path.resolve(ASSETS_DIR, 'profile.jpg');
  if (!fs.existsSync(imagePath)) {
    return res.status(404).json({ error: 'Profile image missing' });
  }

  res.setHeader('Content-Type', 'image/jpeg');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  return res.sendFile(imagePath);
});

module.exports = router;
