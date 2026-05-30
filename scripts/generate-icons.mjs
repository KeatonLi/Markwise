import sharp from "sharp";
import fs from "fs";
import path from "path";

const ICONS_DIR = path.resolve("src-tauri/icons");
const SVG_PATH = path.join(ICONS_DIR, "icon.svg");

// Markwise icon SVG: stylized "M" + sparkle for AI
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1A1A2E"/>
      <stop offset="100%" stop-color="#16213E"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#3B82F6"/>
      <stop offset="100%" stop-color="#60A5FA"/>
    </linearGradient>
  </defs>

  <!-- Background rounded square -->
  <rect x="48" y="48" width="928" height="928" rx="180" ry="180" fill="url(#bg)"/>

  <!-- Stylized "M" mark: two overlapping vertical strokes with a V-cut -->
  <!-- Left stroke -->
  <path d="M 280 780 L 280 300 L 400 520 L 400 300 L 480 300 L 480 780 L 400 780 L 400 560 L 320 780 Z" fill="url(#accent)"/>

  <!-- AI sparkle in top-right -->
  <g transform="translate(670, 280)">
    <!-- Central diamond -->
    <polygon points="0,-36 10,-10 36,0 10,10 0,36 -10,10 -36,0 -10,-10" fill="url(#accent)" opacity="0.9"/>
    <!-- Small outer dots -->
    <circle cx="56" cy="-40" r="8" fill="url(#accent)" opacity="0.6"/>
    <circle cx="-48" cy="52" r="8" fill="url(#accent)" opacity="0.6"/>
    <circle cx="60" cy="44" r="6" fill="url(#accent)" opacity="0.5"/>
    <circle cx="-52" cy="-48" r="6" fill="url(#accent)" opacity="0.5"/>
  </g>
</svg>`;

fs.writeFileSync(SVG_PATH, svg, "utf-8");
console.log("Created SVG: " + SVG_PATH);

// Generate PNG sizes
const sizes = [
  { name: "32x32.png", size: 32 },
  { name: "128x128.png", size: 128 },
  { name: "128x128@2x.png", size: 256 },
  { name: "icon.png", size: 512 },
];

for (const { name, size } of sizes) {
  await sharp(SVG_PATH)
    .resize(size, size)
    .png()
    .toFile(path.join(ICONS_DIR, name));
  console.log(`Generated: ${name} (${size}x${size})`);
}

// Create ICO from 256x256 PNG
// ICO format: embedded PNG data in ICO container
const png256 = await sharp(SVG_PATH).resize(256, 256).png().toBuffer();

// ICO header: 6 bytes
const icoHeader = Buffer.alloc(6);
icoHeader.writeUInt16LE(0, 0);  // reserved
icoHeader.writeUInt16LE(1, 2);  // type ICO = 1
icoHeader.writeUInt16LE(1, 4);  // count = 1

// Directory entry: 16 bytes
const dirEntry = Buffer.alloc(16);
dirEntry.writeUInt8(0, 0);       // width (256 = 0)
dirEntry.writeUInt8(0, 1);       // height (256 = 0)
dirEntry.writeUInt8(0, 2);       // palette
dirEntry.writeUInt8(0, 3);       // reserved
dirEntry.writeUInt16LE(1, 4);    // color planes
dirEntry.writeUInt16LE(32, 6);   // bits per pixel
dirEntry.writeUInt32LE(png256.length, 8);   // image size
dirEntry.writeUInt32LE(22, 12);  // offset = 6 + 16

const ico = Buffer.concat([icoHeader, dirEntry, png256]);
fs.writeFileSync(path.join(ICONS_DIR, "icon.ico"), ico);
console.log("Generated: icon.ico");

// ICNS for macOS: wrap the 512x512 PNG in an icns container
const png512 = await sharp(SVG_PATH).resize(512, 512).png().toBuffer();

// ICNS header + ic07 (128x128) + ic08 (256x256) + ic09 (512x512)
// Simple approach: just embed the 512 PNG as an ic07 entry
const icnsEntries = [];

// For macOS, we need at minimum: ic07 (128px), ic08 (256px), ic09 (512px), ic10 (1024px)
for (const { type, size } of [
  { type: "ic07", size: 128 },
  { type: "ic08", size: 256 },
  { type: "ic09", size: 512 },
]) {
  const buf = await sharp(SVG_PATH).resize(size, size).png().toBuffer();
  const typeBuf = Buffer.from(type, "ascii");
  const sizeBuf = Buffer.alloc(4);
  sizeBuf.writeUInt32BE(8 + buf.length, 0);  // type(4) + size(4) + data
  icnsEntries.push(Buffer.concat([typeBuf, sizeBuf, buf]));
}

const icnsBody = Buffer.concat(icnsEntries);
const icnsMagic = Buffer.from("icns", "ascii");
const icnsSize = Buffer.alloc(4);
icnsSize.writeUInt32BE(8 + icnsBody.length, 0);  // magic(4) + size(4) + body

const icns = Buffer.concat([icnsMagic, icnsSize, icnsBody]);
fs.writeFileSync(path.join(ICONS_DIR, "icon.icns"), icns);
console.log("Generated: icon.icns");

console.log("\nAll icons generated successfully!");
