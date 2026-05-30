import sharp from "sharp";
import fs from "fs";
import path from "path";

const ICONS_DIR = path.resolve("src-tauri/icons");

// Premium icon: layered document + pen + sparkle
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <radialGradient id="bgGlow" cx="50%" cy="40%" r="60%">
      <stop offset="0%" stop-color="#2D2150"/>
      <stop offset="100%" stop-color="#0F0B1A"/>
    </radialGradient>
    <linearGradient id="docGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="#D4D0E8"/>
    </linearGradient>
    <linearGradient id="penGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#7C5CFC"/>
      <stop offset="100%" stop-color="#4A9AF5"/>
    </linearGradient>
    <linearGradient id="sparkleGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFD700"/>
      <stop offset="100%" stop-color="#FF9500"/>
    </linearGradient>
    <filter id="shadow">
      <feDropShadow dx="0" dy="4" stdDeviation="12" flood-color="#000" flood-opacity="0.3"/>
    </filter>
    <filter id="glow">
      <feGaussianBlur stdDeviation="12" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <!-- Background -->
  <rect x="48" y="48" width="928" height="928" rx="196" ry="196" fill="url(#bgGlow)"/>

  <!-- Document shape (white paper, slightly tilted) -->
  <g filter="url(#shadow)" transform="translate(510,480) rotate(-6)">
    <rect x="-170" y="-210" width="340" height="420" rx="32" ry="32" fill="url(#docGrad)" opacity="0.95"/>
    <!-- Paper lines (subtle) -->
    <line x1="-130" y1="-110" x2="130" y2="-110" stroke="#D0CCE0" stroke-width="4" stroke-linecap="round"/>
    <line x1="-130" y1="-60" x2="130" y2="-60" stroke="#D0CCE0" stroke-width="4" stroke-linecap="round"/>
    <line x1="-130" y1="-10" x2="80" y2="-10" stroke="#D0CCE0" stroke-width="4" stroke-linecap="round"/>
    <line x1="-130" y1="40" x2="100" y2="40" stroke="#D0CCE0" stroke-width="4" stroke-linecap="round"/>
    <!-- Pen stroke (accent diagonal line across paper) -->
    <line x1="-140" y1="100" x2="140" y2="-140" stroke="url(#penGrad)" stroke-width="8" stroke-linecap="round" opacity="0.8"/>
  </g>

  <!-- AI Sparkle (top-right corner, outside paper) -->
  <g transform="translate(730, 280)" filter="url(#glow)">
    <circle cx="0" cy="0" r="22" fill="url(#sparkleGrad)"/>
    <path d="M0 -38 L6 -12 L32 0 L6 12 L0 38 L-6 12 L-32 0 L-6 -12 Z" fill="url(#sparkleGrad)" opacity="0.7"/>
    <circle cx="44" cy="-36" r="6" fill="url(#sparkleGrad)" opacity="0.5"/>
    <circle cx="-40" cy="42" r="5" fill="url(#sparkleGrad)" opacity="0.4"/>
    <circle cx="46" cy="38" r="4" fill="url(#sparkleGrad)" opacity="0.5"/>
    <circle cx="-42" cy="-40" r="5" fill="url(#sparkleGrad)" opacity="0.4"/>
  </g>
</svg>`;

fs.writeFileSync(path.join(ICONS_DIR, "icon.svg"), svg, "utf-8");
const svgBuf = Buffer.from(svg);

for (const { name, size } of [{ name: "32x32.png", size: 32 }, { name: "128x128.png", size: 128 }, { name: "128x128@2x.png", size: 256 }, { name: "icon.png", size: 512 }]) {
  await sharp(svgBuf).resize(size, size).png().toFile(path.join(ICONS_DIR, name));
}

// ICO
const png256 = await sharp(svgBuf).resize(256, 256).png().toBuffer();
const h = Buffer.alloc(6); h.writeUInt16LE(0,0); h.writeUInt16LE(1,2); h.writeUInt16LE(1,4);
const de = Buffer.alloc(16); de.writeUInt8(0,0); de.writeUInt8(0,1); de.writeUInt8(0,2); de.writeUInt8(0,3);
de.writeUInt16LE(1,4); de.writeUInt16LE(32,6); de.writeUInt32LE(png256.length,8); de.writeUInt32LE(22,12);
fs.writeFileSync(path.join(ICONS_DIR, "icon.ico"), Buffer.concat([h, de, png256]));

// ICNS
const entries = [];
for (const { type, size } of [{type:"ic07",size:128},{type:"ic08",size:256},{type:"ic09",size:512}]) {
  const b = await sharp(svgBuf).resize(size, size).png().toBuffer();
  entries.push(Buffer.concat([Buffer.from(type,"ascii"), (()=>{const s=Buffer.alloc(4);s.writeUInt32BE(8+b.length,0);return s;})(), b]));
}
const body = Buffer.concat(entries);
fs.writeFileSync(path.join(ICONS_DIR,"icon.icns"), Buffer.concat([Buffer.from("icns","ascii"), (()=>{const s=Buffer.alloc(4);s.writeUInt32BE(8+body.length,0);return s;})(), body]));
console.log("Premium icon generated");
