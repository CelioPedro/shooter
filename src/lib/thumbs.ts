// Our own placeholder "site screenshots": small mock landing pages drawn as SVG data URIs.
// Deterministic per index, so captures of the clone are repeatable.

const PALETTES = [
  ["#101820", "#f2aa4c", "#e8e2d6"], ["#f4efe6", "#1d3557", "#e63946"], ["#0b0b0f", "#7c5cff", "#d9d6ff"],
  ["#e9f1ec", "#14532d", "#86efac"], ["#1f1a17", "#ff7a45", "#f7e9df"], ["#f7f7f2", "#111111", "#ffcc00"],
  ["#0e1a2b", "#4cc9f0", "#cfeffd"], ["#fff4f0", "#b5179e", "#ffd6e8"], ["#151515", "#c6ff3d", "#e9e9e9"],
  ["#eef0ff", "#2b2d90", "#a5b4fc"], ["#24150f", "#d4a373", "#fefae0"], ["#e8f6f3", "#006d77", "#ffddd2"],
];

export function thumb(i: number, w = 1280, h = 804) {
  const [bg, accent, soft] = PALETTES[i % PALETTES.length];
  const v = (i * 37) % 5; // layout variant
  const ink = luminance(bg) > 0.5 ? "#111" : "#f5f5f5";
  const r = (x: number, y: number, ww: number, hh: number, f: string, o = 1, rx = 0) =>
    `<rect x="${x}" y="${y}" width="${ww}" height="${hh}" fill="${f}" opacity="${o}" rx="${rx}"/>`;
  let body = "";
  body += r(64, 44, 120, 22, ink, 0.9) + [0, 1, 2, 3].map((k) => r(w - 520 + k * 110, 50, 80, 10, ink, 0.45)).join("") + r(w - 150, 38, 96, 34, accent, 1, 17);
  if (v === 0 || v === 3) {
    body += r(64, 180, w * 0.55, 64, ink) + r(64, 260, w * 0.42, 64, ink) + r(64, 360, w * 0.3, 14, ink, 0.4) + r(64, 384, w * 0.26, 14, ink, 0.4) + r(64, 440, 180, 52, accent, 1, 26);
    body += r(w * 0.62, 170, w * 0.33, h * 0.62, soft) + `<circle cx="${w * 0.785}" cy="${170 + h * 0.31}" r="${h * 0.16}" fill="${accent}"/>`;
  } else if (v === 1 || v === 4) {
    body += r(w * 0.18, 170, w * 0.64, 80, ink) + r(w * 0.28, 266, w * 0.44, 80, ink) + r(w / 2 - 110, 390, 220, 56, accent, 1, 28);
    body += [0, 1, 2].map((k) => r(64 + k * ((w - 128) / 3), 500, (w - 128) / 3 - 24, h - 540, k === 1 ? accent : soft, 1, 8)).join("");
  } else {
    body += r(0, 110, w, h * 0.55, soft) + r(64, 170, w * 0.5, 96, accent) + r(64, 290, w * 0.36, 18, ink, 0.5) + r(64, 320, w * 0.3, 18, ink, 0.5);
    body += [0, 1, 2, 3].map((k) => r(64 + k * ((w - 128) / 4), h * 0.72, (w - 128) / 4 - 20, h * 0.22, k % 2 ? accent : ink, 0.85, 6)).join("");
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${r(0, 0, w, h, bg)}${body}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function luminance(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
}
