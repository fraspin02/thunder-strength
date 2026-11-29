// Genera segnaposto scuri (grafite #14171F) con gli STESSI nomi file delle foto Codex.
// Non sovrascrive file esistenti: quando Codex salva le foto vere basta lanciare di nuovo
// (o semplicemente sovrascrivere i .png/.webp in public/images).
// Uso: npm run placeholders  (aggiungi --force per rigenerarli tutti)
import sharp from "sharp";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";

const force = process.argv.includes("--force");
const root = join(process.cwd(), "public", "images");

const images = [
  ["hero/hero-rack", 2560, 1440],
  ["ambient/gym-floor", 2560, 1440],
  ["products/power-rack-x1-front", 2000, 2000],
  ["products/power-rack-x1-side", 2000, 2000],
  ["products/bench-adjustable", 2000, 2000],
  ["products/cable-crossover", 2000, 2000],
  ["products/chest-press-plate", 2000, 2000],
  ["products/dumbbell-rack", 2000, 2000],
  ["details/badge-macro", 2000, 1500],
  ["details/weld-steel", 2000, 1500],
];

const svg = (w, h, label) => {
  const s = Math.min(w, h);
  const bw = s * 0.22;
  const bh = bw * 1.6;
  const bx = w / 2 - bw / 2;
  const by = h / 2 - bh / 2;
  const p = (x, y) => `${bx + x * bw},${by + y * bh}`;
  const bolt = [p(0.35, 0), p(1, 0), p(0.66, 0.4), p(0.98, 0.4), p(0.12, 1), p(0.38, 0.55), p(0.04, 0.55)].join(" ");
  const stripes = Array.from({ length: Math.ceil(h / 24) }, (_, i) =>
    `<rect x="0" y="${i * 24}" width="${w}" height="1" fill="#ffffff" opacity="0.025"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <radialGradient id="g" cx="50%" cy="45%" r="70%">
      <stop offset="0%" stop-color="#1C2029"/>
      <stop offset="65%" stop-color="#14171F"/>
      <stop offset="100%" stop-color="#0B0D12"/>
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
  ${stripes}
  <polygon points="${bolt}" fill="none" stroke="#8A93A6" stroke-opacity="0.18" stroke-width="${s * 0.004}"/>
  <text x="${w / 2}" y="${by + bh + s * 0.08}" fill="#8A93A6" fill-opacity="0.35" font-family="Arial, sans-serif"
    font-size="${s * 0.022}" letter-spacing="${s * 0.008}" text-anchor="middle">SEGNAPOSTO · ${label.toUpperCase()}</text>
</svg>`;
};

for (const [name, w, h] of images) {
  const base = join(root, name);
  mkdirSync(dirname(base), { recursive: true });
  const buf = Buffer.from(svg(w, h, name.split("/")[1]));
  for (const ext of ["webp", "png"]) {
    const out = `${base}.${ext}`;
    if (existsSync(out) && !force) { console.log("skip", out); continue; }
    const img = sharp(buf);
    await (ext === "webp" ? img.webp({ quality: 85 }) : img.png({ compressionLevel: 9 })).toFile(out);
    console.log("ok  ", out);
  }
}
