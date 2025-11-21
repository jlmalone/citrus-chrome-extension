#!/usr/bin/env node

/**
 * Simple icon generator for Citrus Chrome Extension
 * Creates basic PNG icons without external dependencies
 */

const fs = require('fs');
const path = require('path');

// Create a simple PNG data URL and save it as a file
function createSimplePNG(size) {
  // This is a minimal orange square PNG encoded as base64
  // Each size will use the same basic orange gradient design
  const canvas = createCanvas(size);
  return canvas;
}

function createCanvas(size) {
  // Create a simple SVG that can be used as a data URL
  // For a quick solution, we'll create base64 encoded minimal PNGs

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
    <defs>
      <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:#FF6B35;stop-opacity:1" />
        <stop offset="100%" style="stop-color:#FF8E53;stop-opacity:1" />
      </linearGradient>
    </defs>
    <circle cx="${size/2}" cy="${size/2}" r="${size/2 - 2}" fill="url(#grad)"/>
    <circle cx="${size/2}" cy="${size/2}" r="${size/3}" fill="none" stroke="white" stroke-width="${size/25}"/>
    ${Array.from({length: 8}, (_, i) => {
      const angle = (Math.PI * 2 / 8) * i;
      const x = size/2 + Math.cos(angle) * size/3;
      const y = size/2 + Math.sin(angle) * size/3;
      return `<line x1="${size/2}" y1="${size/2}" x2="${x}" y2="${y}" stroke="white" stroke-width="${size/40}"/>`;
    }).join('\n    ')}
  </svg>`;

  return svg;
}

// For Node.js without canvas library, we'll use a different approach
// Let's create simple solid color PNGs using raw PNG format

function createMinimalPNG(width, height, r, g, b) {
  const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR chunk
  const ihdr = Buffer.alloc(25);
  ihdr.writeUInt32BE(13, 0); // chunk length
  ihdr.write('IHDR', 4);
  ihdr.writeUInt32BE(width, 8);
  ihdr.writeUInt32BE(height, 12);
  ihdr.writeUInt8(8, 16); // bit depth
  ihdr.writeUInt8(2, 17); // color type (RGB)
  ihdr.writeUInt8(0, 18); // compression
  ihdr.writeUInt8(0, 19); // filter
  ihdr.writeUInt8(0, 20); // interlace

  const crc = require('zlib').crc32(ihdr.slice(4, 21));
  ihdr.writeUInt32BE(crc, 21);

  // Create image data
  const pixelData = Buffer.alloc(height * (1 + width * 3));
  for (let y = 0; y < height; y++) {
    const rowStart = y * (1 + width * 3);
    pixelData[rowStart] = 0; // filter type
    for (let x = 0; x < width; x++) {
      const pixelStart = rowStart + 1 + x * 3;
      pixelData[pixelStart] = r;
      pixelData[pixelStart + 1] = g;
      pixelData[pixelStart + 2] = b;
    }
  }

  // Compress the data
  const compressed = require('zlib').deflateSync(pixelData);

  // IDAT chunk
  const idat = Buffer.alloc(compressed.length + 12);
  idat.writeUInt32BE(compressed.length, 0);
  idat.write('IDAT', 4);
  compressed.copy(idat, 8);
  const idatCrc = require('zlib').crc32(idat.slice(4, 8 + compressed.length));
  idat.writeUInt32BE(idatCrc, 8 + compressed.length);

  // IEND chunk
  const iend = Buffer.from([0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130]);

  return Buffer.concat([PNG_SIGNATURE, ihdr, idat, iend]);
}

// Generate icons
console.log('Generating placeholder icons...');

const iconDir = path.join(__dirname, 'icons');

// Create simple orange PNGs (RGB: 255, 107, 53 = #FF6B35)
try {
  const icon16 = createMinimalPNG(16, 16, 255, 107, 53);
  const icon48 = createMinimalPNG(48, 48, 255, 107, 53);
  const icon128 = createMinimalPNG(128, 128, 255, 142, 83);

  fs.writeFileSync(path.join(iconDir, 'icon16.png'), icon16);
  fs.writeFileSync(path.join(iconDir, 'icon48.png'), icon48);
  fs.writeFileSync(path.join(iconDir, 'icon128.png'), icon128);

  console.log('✓ Generated icon16.png');
  console.log('✓ Generated icon48.png');
  console.log('✓ Generated icon128.png');
  console.log('\nNote: These are simple placeholder icons.');
  console.log('For better icons, open icons/generate-pngs.html in your browser.');
} catch (error) {
  console.error('Error generating icons:', error.message);
  console.log('\nPlease generate icons manually:');
  console.log('1. Open icons/generate-pngs.html in your browser');
  console.log('2. Click the buttons to download PNG files');
  console.log('3. Save them in the icons/ directory');
}
