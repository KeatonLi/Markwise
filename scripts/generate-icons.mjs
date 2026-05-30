import sharp from "sharp";
import fs from "fs";
import path from "path";

const ICONS_DIR = path.resolve("src-tauri/icons");

// Elegant Markwise icon: gradient rounded square with refined M mark + subtle sparkle
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1A1A2E"/>
      <stop offset="50%" stop-color="#16213E"/>
      <stop offset="100%" stop-color="#0F3460"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#007AFF"/>
      <stop offset="100%" stop-color="#5E5CE6"/>
    </linearGradient>
    <linearGradient id="sparkle" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="#A4D1FF"/>
    </linearGradient>
  </defs>

  <!-- Background -->
  <rect x="48" y="48" width="928" height="928" rx="196" ry="196" fill="url(#bg)"/>

  <!-- Subtle inner glow ring -->
  <rect x="48" y="48" width="928" height="928" rx="196" ry="196" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="2"/>

  <!-- Stylized refined M -->
  <g transform="translate(512,512)">
    <path d="M-180 260 L-180 -200 L-60 60 L-60 -200 L 0 -200 L 0 260 L-60 260 L-60 80 L-120 260 L-180 260 Z"
      fill="url(#accent)" opacity="0.95"/>

    <!-- AI sparkle in upper right quadrant -->
    <g transform="translate(140, -180) scale(1.1)">
      <circle cx="0" cy="0" r="18" fill="url(#sparkle)" opacity="0.9"/>
      <!-- Star points -->
      <path d="M0 -22 L0 22 M-22 0 L22 0 M-15.5 -15.5 L15.5 15.5 M-15.5 15.5 L15.5 -15.5"
        stroke="url(#sparkle)" stroke-width="3" stroke-linecap="round" opacity="0.5"/>
      <!-- Outer dots -->
      <circle cx="40" cy="-30" r="5" fill="url(#sparkle)" opacity="0.4"/>
      <circle cx="-35" cy="38" r="4" fill="url(#sparkle)" opacity="0.3"/>
      <circle cx="42" cy="32" r="3.5" fill="url(#sparkle)" opacity="0.35"/>
      <circle cx="-38" cy="-35" r="4.5" fill="url(#sparkle)" opacity="0.3"/>
    </g>
  </g>
</svg>`;

fs.writeFileSync(path.join(ICONS_DIR, "icon.svg"), svg, "utf-8");
console.log("SVG created");

const sizes = [
  { name: "32x32.png", size: 32 },
  { name: "128x128.png", size: 128 },
  { name: "128x128@2x.png", size: 256 },
  { name: "icon.png", size: 512 },
];

for (const { name, size } of sizes) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(path.join(ICONS_DIR, name));
  console.log(`Generated: ${name}`);
}

// ICO
const png256 = await sharp(Buffer.from(svg)).resize(256, 256).png().toBuffer();
const icoHeader = Buffer.alloc(6);
icoHeader.writeUInt16LE(0, 0); icoHeader.writeUInt16LE(1, 2); icoHeader.writeUInt16LE(1, 4);
const dirEntry = Buffer.alloc(16);
dirEntry.writeUInt8(0,0); dirEntry.writeUInt8(0,1); dirEntry.writeUInt8(0,2); dirEntry.writeUInt8(0,3);
dirEntry.writeUInt16LE(1,4); dirEntry.writeUInt16LE(32,6);
dirEntry.writeUInt32LE(png256.length, 8); dirEntry.writeUInt32LE(22, 12);
fs.writeFileSync(path.join(ICONS_DIR, "icon.ico"), Buffer.concat([icoHeader, dirEntry, png256]));
console.log("Generated: icon.ico");

// ICNS
const icnsEntries = [];
for (const { type, size } of [{ type: "ic07", size: 128 }, { type: "ic08", size: 256 }, { type: "ic09", size: 512 }]) {
  const buf = await sharp(Buffer.from(svg)).resize(size, size).png().toBuffer();
  const typeBuf = Buffer.from(type, "ascii");
  const sizeBuf = Buffer.alloc(4); sizeBuf.writeUInt32BE(8 + buf.length, 0);
  icnsEntries.push(Buffer.concat([typeBuf, sizeBuf, buf]));
}
const icnsBody = Buffer.concat(icnsEntries);
const icnsMagic = Buffer.from("icns", "ascii");
const icnsSize = Buffer.alloc(4); icnsSize.writeUInt32BE(8 + icnsBody.length, 0);
fs.writeFileSync(path.join(ICONS_DIR, "icon.icns"), Buffer.concat([icnsMagic, icnsSize, icnsBody]));
console.log("Generated: icon.icns");
console.log("Done!");
