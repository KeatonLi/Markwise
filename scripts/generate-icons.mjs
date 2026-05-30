import sharp from "sharp";
import fs from "fs";
import path from "path";

const ICONS_DIR = path.resolve("src-tauri/icons");

// MW monogram: white/gray minimal style
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#E8E8ED"/>
      <stop offset="100%" stop-color="#D1D1D6"/>
    </linearGradient>
    <linearGradient id="letters" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#3A3A3C"/>
      <stop offset="100%" stop-color="#1C1C1E"/>
    </linearGradient>
  </defs>

  <!-- Background: rounded square, light gray -->
  <rect x="64" y="64" width="896" height="896" rx="200" ry="200" fill="url(#bg)"/>

  <!-- MW letters: bold, geometric -->
  <g transform="translate(512,512)">
    <!-- M -->
    <path d="M-220 200 L-220 -180 L-140 -180 L-50 20 L-50 -180 L 20 -180 L 20 200 L-60 200 L-60 40 L-140 200 Z"
      fill="url(#letters)" opacity="0.9"/>
    <!-- W -->
    <path d="M 60 200 L 60 -180 L 130 -180 L 220 20 L 220 -180 L 290 -180 L 290 200 L 220 200 L 220 40 L 130 200 Z"
      fill="url(#letters)" opacity="0.9"/>
  </g>
</svg>`;

fs.writeFileSync(path.join(ICONS_DIR, "icon.svg"), svg, "utf-8");
const svgBuf = Buffer.from(svg);

for (const { name, size } of [
  { name: "32x32.png", size: 32 },
  { name: "128x128.png", size: 128 },
  { name: "128x128@2x.png", size: 256 },
  { name: "icon.png", size: 512 },
]) {
  await sharp(svgBuf).resize(size, size).png().toFile(path.join(ICONS_DIR, name));
}

// ICO
const png256 = await sharp(svgBuf).resize(256, 256).png().toBuffer();
const h = Buffer.alloc(6); h.writeUInt16LE(0,0); h.writeUInt16LE(1,2); h.writeUInt16LE(1,4);
const de = Buffer.alloc(16);
de.writeUInt8(0,0); de.writeUInt8(0,1); de.writeUInt8(0,2); de.writeUInt8(0,3);
de.writeUInt16LE(1,4); de.writeUInt16LE(32,6); de.writeUInt32LE(png256.length,8); de.writeUInt32LE(22,12);
fs.writeFileSync(path.join(ICONS_DIR, "icon.ico"), Buffer.concat([h, de, png256]));

// ICNS
const entries = [];
for (const { type, size } of [{ type: "ic07", size: 128 }, { type: "ic08", size: 256 }, { type: "ic09", size: 512 }]) {
  const b = await sharp(svgBuf).resize(size, size).png().toBuffer();
  const tb = Buffer.from(type, "ascii"); const sb = Buffer.alloc(4); sb.writeUInt32BE(8 + b.length, 0);
  entries.push(Buffer.concat([tb, sb, b]));
}
const body = Buffer.concat(entries);
const magic = Buffer.from("icns", "ascii"); const ms = Buffer.alloc(4); ms.writeUInt32BE(8 + body.length, 0);
fs.writeFileSync(path.join(ICONS_DIR, "icon.icns"), Buffer.concat([magic, ms, body]));
console.log("Icons generated (white/gray MW)");
