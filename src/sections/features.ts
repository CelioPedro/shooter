import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { isoSVG, isoScene, type Box } from "../lib/iso";
import { rhHeading, rollBtn } from "../lib/ui";
import "./features.css";

const C = Math.cos(Math.PI / 6) * 100;
const clone = (b: Box[]) => b.map((x) => ({ ...x }));

/** viewBox around the boxes' projected corners, with room above for motion that leaves the base pose. */
function fit(boxes: Box[], pad = 12, extraTop = 0) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const b of boxes)
    for (const [x, y] of [[b.x, b.y], [b.x + b.w, b.y], [b.x, b.y + b.d], [b.x + b.w, b.y + b.d]])
      for (const z of [b.z, b.z + b.h]) {
        const sx = (x - y) * C, sy = (x + y) * 50 - z * 100;
        x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
      }
  return [x0 - pad, y0 - pad - extraTop, x1 - x0 + pad * 2, y1 - y0 + pad * 2 + extraTop];
}

type Card = {
  title: string; text: string; span: number;
  boxes: Box[];
  /** Hover loop: adds tweens to tl for one period; the scene's boxes are the tween targets. */
  play: (tl: gsap.core.Timeline, b: Box[]) => void;
  period: number;
};

// 1 — three bars and a brand cube: everything flattens, then rises back one by one.
const bars: Box[] = [
  { x: 0, y: 0, w: 0.66, d: 0.66, z: 0, h: 1.0 },
  { x: 0.7, y: -0.7, w: 0.66, d: 0.66, z: 0, h: 1.4 },
  { x: 1.4, y: -1.4, w: 0.66, d: 0.66, z: 0, h: 0.75 },
  { x: 0.865, y: -0.535, w: 0.33, d: 0.33, z: 1.4, h: 0.33, brand: true },
];
// 2 — 3×3 floor tiles, brand cube on the centre tile lifts off and lands again.
const grid: Box[] = [];
for (let s = 0; s <= 4; s++) for (let i = 0; i < 3; i++) { const j = s - i; if (j >= 0 && j < 3) grid.push({ x: i * 0.6, y: j * 0.6, w: 0.5, d: 0.5, z: 0, h: 0.1 }); }
grid.push({ x: 0.65, y: 0.65, w: 0.4, d: 0.4, z: 0.1, h: 0.4, brand: true });
// 3 — three cubes side by side; the outer two slide into the middle one and back.
const cubes: Box[] = [0, 1, 2].map((i) => ({ x: i * 0.72, y: -i * 0.72, w: 0.7, d: 0.7, z: 0, h: 0.7, brand: i === 1 }));
// 4 — ten thin slabs with a saturating height profile; they straighten into a ramp.
const SLAB_H = (i: number) => 1.3 * (1 - Math.exp(-(i + 0.17)));
const slabs: Box[] = Array.from({ length: 10 }, (_, i) => ({ x: i * 0.18, y: 0, w: 0.05, d: 0.7, z: 0, h: SLAB_H(i), brand: i === 9 }));
// 5 — four stacked plates; the lower ones slide out to either side and restack.
const plates: Box[] = [0, 1, 2, 3].map((k) => ({ x: 0, y: 0, w: 1.1, d: 1.1, z: k * 0.16, h: 0.1, brand: k === 3 }));
// 6 — a fan of cards; every loop they all step back one slot and a new brand card arrives in front.
const fan: Box[] = Array.from({ length: 11 }, (_, i) => ({ x: i * 0.22, y: 0, w: 0.04, d: 0.62, z: 0, h: 0.78, brand: i >= 9, o: i === 10 ? 0 : 1 }));

const CARDS: Card[] = [
  { title: "Movimento que ganha o pitch", text: "Revelações, menus e sliders prontos para o site do cliente, sem começar do zero.", span: 5, boxes: bars, period: 2.55,
    play: (tl, b) => {
      tl.to(b.slice(0, 3), { h: 0.1, duration: 0.62, ease: "sharp" }, 0).to(b[3], { z: 0.1, duration: 0.62, ease: "sharp" }, 0);
      tl.to(b[0], { h: 1.0, duration: 0.8, ease: "sharp" }, 0.9).to(b[2], { h: 0.75, duration: 0.85, ease: "sharp" }, 1.02)
        .to(b[1], { h: 1.4, duration: 0.9, ease: "sharp" }, 1.15).to(b[3], { z: 1.4, duration: 0.9, ease: "sharp" }, 1.15);
    } },
  { title: "Seu agente de IA acerta de primeira", text: "Nosso servidor MCP entrega ao Claude Code ou ao Cursor o código real de cada componente.", span: 4, boxes: grid, period: 2.55,
    play: (tl, b) => {
      const cube = b[b.length - 1];
      tl.to(cube, { z: 1.15, duration: 0.62, ease: "sharp" }, 0).to(cube, { z: 0.1, duration: 0.63, ease: "sharp" }, 1.0);
    } },
  { title: "React, Vue ou HTML puro", text: "Todo componente vem nos três formatos. Escolha o seu e cole.", span: 3, boxes: cubes, period: 2.55,
    play: (tl, b) => {
      tl.to([b[0], b[2]], { x: b[1].x, y: b[1].y, duration: 0.68, ease: "sharp" }, 0)
        .to(b[0], { x: 0, y: 0, duration: 0.8, ease: "sharp" }, 1.0).to(b[2], { x: 1.44, y: -1.44, duration: 0.8, ease: "sharp" }, 1.0);
    } },
  { title: "“Um pouco mais lento?” Um controle.", text: "Cada tempo, curva e distância é um ajuste. O cliente pede, você muda em segundos.", span: 3, boxes: slabs, period: 2.55,
    play: (tl, b) => {
      b.forEach((s, i) => tl.to(s, { h: 1.3 * (0.2 + (0.8 * i) / 9), duration: 0.86, ease: "sharp" }, 0).to(s, { h: SLAB_H(i), duration: 0.83, ease: "sharp" }, 1.33));
    } },
  { title: "Código que você não precisa revisar", text: "Limpa o que criou, respeita movimento reduzido e não pesa no carregamento.", span: 4, boxes: plates, period: 2.55,
    play: (tl, b) => {
      tl.to(b[0], { y: 0.37, duration: 0.7, ease: "sharp" }, 0.03).to(b[1], { x: 0.45, duration: 0.7, ease: "sharp" }, 0.03).to(b[2], { x: 0.15, y: 0.15, duration: 0.7, ease: "sharp" }, 0.03)
        .to(b[0], { y: 0, duration: 0.8, ease: "sharp" }, 0.96).to(b[1], { x: 0, duration: 0.8, ease: "sharp" }, 0.96).to(b[2], { x: 0, y: 0, duration: 0.8, ease: "sharp" }, 0.96);
    } },
  { title: "Um novo toda semana", text: "187 componentes hoje, e a biblioteca não para de crescer.", span: 5, boxes: fan, period: 1.4,
    play: (tl, b) => {
      tl.to(b, { x: "-=0.22", duration: 0.9, ease: "sharp" }, 0).to(b[0], { o: 0, duration: 0.9, ease: "sharp" }, 0).to(b[10], { o: 1, duration: 0.9, ease: "sharp" }, 0);
    } },
];

const VIEW = CARDS.map((c, i) => fit(c.boxes, 14, i === 1 ? 0 : 0));

export const featuresHTML = `
<section id="features" class="feat" data-theme="dark">
  <div class="container feat__inner">
    ${rhHeading(["Pronto para o cliente", "no momento em que você cola."], "h2 feat__title").replace("<h2", "<h2 data-rh")}
    <div class="feat__rail">
      ${CARDS.map((c, i) => `
      <article class="feat__card" style="--span:${c.span}" data-card="${i}">
        <div class="feat__art">${isoSVG(c.boxes, VIEW[i])}</div>
        <div class="feat__copy"><h3>${c.title}</h3><p>${c.text}</p></div>
      </article>`).join("")}
    </div>
    <div class="feat__cta">${rollBtn("Ver a biblioteca", { cls: "btn" })}</div>
  </div>
</section>`;

/*
 * Measured on the reference (hover, virtual clock, 30 fps):
 *  card 1  flatten 0.05→0.6 sharp; rise back 0.95 / 1.07 / 1.2, ~0.75s each; loop 2.55s while hovered
 *  card 6  step back one slot 0.1→0.8 sharp, first card fades out, new one fades in; loop 1.4s
 *  cards 2–5 from frame activity: go 0→0.6–0.76s, return from 1.0 (card 4: 1.33) over 0.63–0.73s
 */
export function initFeatures() {
  const root = document.querySelector<HTMLElement>("#features")!;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  root.querySelectorAll<HTMLElement>(".feat__card").forEach((el, i) => {
    const card = CARDS[i];
    const base = clone(card.boxes);
    const scene = isoScene(el.querySelector("svg")!, clone(card.boxes));
    let hovered = false;
    const tl = gsap.timeline({ paused: true, repeat: -1, onUpdate: scene.render,
      onRepeat: () => { scene.reset(base); if (!hovered) tl.pause(0); } });
    card.play(tl, scene.boxes);
    tl.set({}, {}, card.period); // fixed period, as on the reference
    if (reduce) return;
    el.addEventListener("pointerenter", () => { hovered = true; if (!tl.isActive()) tl.restart(); });
    el.addEventListener("pointerleave", () => { hovered = false; });
  });

  // "Ver a biblioteca": hidden 16px low, rises in once the rail is in view.
  const cta = root.querySelector<HTMLElement>(".feat__cta")!;
  gsap.set(cta, { y: 16, autoAlpha: 0 });
  ScrollTrigger.create({ trigger: cta, start: "top 90%", once: true,
    onEnter: () => gsap.to(cta, { y: 0, autoAlpha: 1, duration: 0.6, ease: "power3.out" }) });
}
