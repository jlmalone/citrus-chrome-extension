// Simple icon generator using Node.js
const fs = require('fs');
const path = require('path');

// Create icons directory
const iconsDir = path.join(__dirname, 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// SVG icon template
const createSvgIcon = (size) => `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" fill="#ff8c00" rx="${size * 0.2}"/>
  <circle cx="${size / 2}" cy="${size / 2}" r="${size * 0.35}" fill="#fff"/>
  <g stroke="#ff8c00" stroke-width="${size * 0.03}" fill="none">
    <line x1="${size / 2}" y1="${size / 2}" x2="${size / 2}" y2="${size * 0.15}"/>
    <line x1="${size / 2}" y1="${size / 2}" x2="${size * 0.85}" y2="${size * 0.32}"/>
    <line x1="${size / 2}" y1="${size / 2}" x2="${size * 0.85}" y2="${size * 0.68}"/>
    <line x1="${size / 2}" y1="${size / 2}" x2="${size / 2}" y2="${size * 0.85}"/>
    <line x1="${size / 2}" y1="${size / 2}" x2="${size * 0.15}" y2="${size * 0.68}"/>
    <line x1="${size / 2}" y1="${size / 2}" x2="${size * 0.15}" y2="${size * 0.32}"/>
  </g>
  <circle cx="${size / 2}" cy="${size / 2}" r="${size * 0.06}" fill="#ff8c00"/>
  <text x="${size / 2}" y="${size * 0.95}" font-family="Arial, sans-serif" font-size="${size * 0.25}" font-weight="bold" fill="#fff" text-anchor="middle">🍊</text>
</svg>`;

// Generate SVG icons
const sizes = [16, 32, 48, 128];
sizes.forEach(size => {
  const svg = createSvgIcon(size);
  fs.writeFileSync(path.join(iconsDir, `icon${size}.svg`), svg);
  console.log(`Generated icon${size}.svg`);
});

console.log('Icons generated successfully!');
