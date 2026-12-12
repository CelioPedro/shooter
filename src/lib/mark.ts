// Âmbar camera mark (brand/logo). Filled artwork for rest, centre-line strokes for the draw-in animations.
// 256-unit grid; tight viewBox around the body. Body uses currentColor, the band always the brand colour.
const VB = "22 28 212 200";
const BODY = "M30 76A40 40 0 0 1 70 36H186A40 40 0 0 1 226 76V80H30ZM56 47H78A6 6 0 0 1 84 53V63A6 6 0 0 1 78 69H56A6 6 0 0 1 50 63V53A6 6 0 0 1 56 47ZM30 96H226V180A40 40 0 0 1 186 220H70A40 40 0 0 1 30 180ZM86 150A42 42 0 1 0 170 150A42 42 0 1 0 86 150ZM106 150A22 22 0 1 0 150 150A22 22 0 1 0 106 150ZM96 202H160A4 4 0 0 1 164 206V206A4 4 0 0 1 160 210H96A4 4 0 0 1 92 206V206A4 4 0 0 1 96 202Z";
const BAND = "M30 80H226V96H30Z";
// Centre lines of the same shapes (stroke 16): body, band, viewfinder, lens ring, film slot. Drawn in this order.
export const MARK_LINES = [
  "M70 44H186A32 32 0 0 1 218 76V180A32 32 0 0 1 186 212H70A32 32 0 0 1 38 180V76A32 32 0 0 1 70 44Z",
  "M38 88H218",
  "M60 58H74",
  "M96 150A32 32 0 1 0 160 150A32 32 0 1 0 96 150Z",
  "M100 206H156",
];

/** Filled mark, optionally with stroke passes stacked on top (for the draw animations). */
export const markSVG = (passes: string[] = [], cls = "") =>
  `<svg class="mark ${cls}" viewBox="${VB}" aria-hidden="true">` +
  `<g class="mark__fill"><path d="${BAND}" fill="var(--brand)"/><path d="${BODY}" fill="currentColor" fill-rule="evenodd"/></g>` +
  passes.map((p) => `<g class="mark__lines" data-pass="${p}" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round">${MARK_LINES.map((d) => `<path d="${d}"/>`).join("")}</g>`).join("") +
  `</svg>`;
