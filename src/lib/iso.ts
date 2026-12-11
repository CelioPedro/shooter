// Isometric line-art boxes, same drawing rules as the reference illustrations:
// three faces per box, background fill (so boxes occlude each other), hairline strokes
// with per-face opacity, the left face dashed. 1 world unit = 100 px before the viewBox scales it.

const C = Math.cos(Math.PI / 6) * 100;
const S = 50;
const NS = "http://www.w3.org/2000/svg";

export type Box = { x: number; y: number; z: number; w: number; d: number; h: number; o?: number; brand?: boolean };

const P = (x: number, y: number, z: number) => `${((x - y) * C).toFixed(2)},${((x + y) * S - z * 100).toFixed(2)}`;

function faces(b: Box): [string, string, string] {
  const x0 = b.x, x1 = b.x + b.w, y0 = b.y, y1 = b.y + b.d, z0 = b.z, z1 = b.z + b.h;
  return [
    [P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)].join(" "), // left (front-left) face
    [P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)].join(" "), // right face
    [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)].join(" "), // top
  ];
}

const POLY = ['stroke-opacity="0.46" stroke-dasharray="2 1.5"', 'stroke-opacity="0.4"', 'stroke-opacity="0.52"'];

/** Static markup for an illustration; `viewBox` is [minX, minY, w, h] in projected px. */
export function isoSVG(boxes: Box[], viewBox: number[], cls = "iso") {
  return `<svg class="${cls}" viewBox="${viewBox.join(" ")}" aria-hidden="true">${boxes.map(groupHTML).join("")}</svg>`;
}

const groupHTML = (b: Box) => {
  const f = faces(b);
  return `<g data-box class="iso__box${b.brand ? " is-brand" : ""}"${b.o !== undefined ? ` style="opacity:${b.o}"` : ""}>${f
    .map((pts, i) => `<polygon points="${pts}" ${POLY[i]} stroke="currentColor" stroke-width="1" vector-effect="non-scaling-stroke"/>`)
    .join("")}</g>`;
};

/** Live scene: tween the Box objects (gsap.to(scene.boxes[i], …)) and call render() on update. */
export function isoScene(svg: SVGSVGElement, boxes: Box[]) {
  const groups = [...svg.querySelectorAll<SVGGElement>("[data-box]")];
  const render = () =>
    boxes.forEach((b, i) => {
      const f = faces(b);
      const polys = groups[i].children;
      for (let k = 0; k < 3; k++) polys[k].setAttribute("points", f[k]);
      groups[i].style.opacity = String(b.o ?? 1);
    });
  const reset = (to: Box[]) => { to.forEach((t, i) => Object.assign(boxes[i], t)); render(); };
  return { boxes, render, reset };
}

export const NS_SVG = NS;
