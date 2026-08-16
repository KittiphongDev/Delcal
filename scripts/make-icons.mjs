// Generates the app's PNG icons with no image dependencies.
// Run: node scripts/make-icons.mjs
import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "public");

/* ── minimal PNG writer ── */
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf) {
  let c = -1;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function encodePng(width, height, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  // Each scanline is prefixed with a filter byte (0 = none).
  const raw = Buffer.alloc(height * (width * 4 + 1));
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0;
    rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/* ── drawing ── */
const AMBER_TOP = [251, 191, 36];
const AMBER_BOTTOM = [217, 119, 6];
const INK = [26, 19, 5];
const CREAM = [255, 251, 235];

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** Coverage of a circle edge over one pixel, for cheap anti-aliasing. */
function ring(dist, radius, halfWidth) {
  const d = Math.abs(dist - radius);
  return Math.max(0, Math.min(1, halfWidth - d + 0.5));
}

function drawIcon(size, { maskable = false } = {}) {
  const rgba = Buffer.alloc(size * size * 4);
  const c = size / 2;
  // Maskable icons get a full-bleed square; standard icons a rounded squircle.
  const corner = maskable ? 0 : size * 0.235;
  const scale = maskable ? 0.78 : 1; // keep art inside the safe zone

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const px = x + 0.5;
      const py = y + 0.5;

      // Rounded-rect alpha.
      let alpha = 1;
      if (corner > 0) {
        const dx = Math.max(corner - px, px - (size - corner), 0);
        const dy = Math.max(corner - py, py - (size - corner), 0);
        if (dx > 0 && dy > 0) {
          alpha = Math.max(0, Math.min(1, corner - Math.hypot(dx, dy) + 0.5));
        }
      }

      let color = mix(AMBER_TOP, AMBER_BOTTOM, y / size);

      // Target rings, centred.
      const dist = Math.hypot(px - c, py - c) / scale;
      const outer = ring(dist, size * 0.3, size * 0.045);
      const inner = ring(dist, size * 0.175, size * 0.04);
      const dot = Math.max(0, Math.min(1, size * 0.075 - dist + 0.5));

      const inkCover = Math.max(outer, inner);
      if (inkCover > 0) color = mix(color, INK, inkCover);
      if (dot > 0) color = mix(color, CREAM, dot);

      const i = (y * size + x) * 4;
      rgba[i] = Math.round(color[0]);
      rgba[i + 1] = Math.round(color[1]);
      rgba[i + 2] = Math.round(color[2]);
      rgba[i + 3] = Math.round(alpha * 255);
    }
  }
  return encodePng(size, size, rgba);
}

mkdirSync(OUT, { recursive: true });

writeFileSync(join(OUT, "apple-icon.png"), drawIcon(180));
writeFileSync(join(OUT, "icon-192.png"), drawIcon(192));
writeFileSync(join(OUT, "icon-512.png"), drawIcon(512, { maskable: true }));

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FBBF24"/>
      <stop offset="1" stop-color="#D97706"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="120" fill="url(#g)"/>
  <circle cx="256" cy="256" r="154" fill="none" stroke="#1A1305" stroke-width="46"/>
  <circle cx="256" cy="256" r="90" fill="none" stroke="#1A1305" stroke-width="41"/>
  <circle cx="256" cy="256" r="38" fill="#FFFBEB"/>
</svg>
`;
writeFileSync(join(OUT, "icon.svg"), svg);

console.log("Icons written to public/");
