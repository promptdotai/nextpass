import React from 'react';

/**
 * High-resolution inline SVG fallback placeholder for Nextpass.
 * Renders an off-line resilient, branded Nextpass graphic with royal blue gradient.
 */
export const NEXTPASS_FALLBACK_IMAGE = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="100%" height="100%">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0052FF"/>
      <stop offset="50%" stop-color="#1D4ED8"/>
      <stop offset="100%" stop-color="#0B1120"/>
    </linearGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="8" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>
  <rect width="800" height="450" fill="url(#bg)"/>
  
  <!-- Subtle Grid Texture -->
  <g opacity="0.08" stroke="#FFFFFF" stroke-width="1">
    <line x1="0" y1="90" x2="800" y2="90"/>
    <line x1="0" y1="180" x2="800" y2="180"/>
    <line x1="0" y1="270" x2="800" y2="270"/>
    <line x1="0" y1="360" x2="800" y2="360"/>
    <line x1="160" y1="0" x2="160" y2="450"/>
    <line x1="320" y1="0" x2="320" y2="450"/>
    <line x1="480" y1="0" x2="480" y2="450"/>
    <line x1="640" y1="0" x2="640" y2="450"/>
  </g>
  
  <!-- Centered Nextpass 3D Emblem -->
  <g transform="translate(400, 200)" filter="url(#glow)">
    <rect x="-56" y="-56" width="112" height="112" rx="28" fill="#FFFFFF" fill-opacity="0.12" stroke="#FFFFFF" stroke-width="2"/>
    <path d="M-24,24 L-24,-16 L12,24 L12,-20 M8,-24 L24,-24 L24,-8" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  
  <text x="400" y="300" text-anchor="middle" fill="#FFFFFF" font-family="system-ui, -apple-system, sans-serif" font-size="24" font-weight="800" letter-spacing="3">NEXTPASS</text>
  <text x="400" y="328" text-anchor="middle" fill="#93C5FD" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="600" letter-spacing="1">AI &amp; BUSINESS HUB</text>
</svg>
`)}`;

/**
 * Event handler for broken or slow-loading images.
 * Replaces the failed source with the branded Nextpass fallback without crashing or displaying broken icon.
 */
export const handleImageError = (
  e: React.SyntheticEvent<HTMLImageElement, Event>,
  fallbackSrc: string = NEXTPASS_FALLBACK_IMAGE
) => {
  const target = e.currentTarget;
  if (target.src !== fallbackSrc) {
    target.onerror = null; // Guard against recursive error loops
    target.src = fallbackSrc;
  }
};
