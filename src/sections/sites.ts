import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { rhHeading, rollBtn } from "../lib/ui";
import { img } from "../lib/photos";
import "./sites.css";

// Featured stories: one full job per card, the three niches alternating. [tag, title, meta, photo]
const STORIES: [string, string, string, string][] = [
  ["Casamento", "Ana & Léo na serra", "Gramado, RS · 640 fotos", "cas-07"],
  ["Ensaio", "Clara & Teo no fim de tarde", "Curitiba, PR · 120 fotos", "ret-06"],
  ["Marca", "Atelier Vento, coleção Verão", "Campanha · 48 fotos", "mar-11"],
  ["Casamento", "Bia & Davi em casa", "Morretes, PR · 520 fotos", "cas-10"],
  ["Retrato", "Helena, retrato autoral", "Estúdio · 35 fotos", "ret-02"],
  ["Gastronomia", "Casa Brasa, novo cardápio", "Curitiba, PR · 60 fotos", "mar-09"],
  ["Casamento", "Lu & Rô, cerimônia íntima", "Antonina, PR · 380 fotos", "cas-06"],
  ["Produto", "Lumi Skin, linha Essencial", "E-commerce · 72 fotos", "mar-13"],
];
const SITES = STORIES.map(([, title]) => title);

// Slot k (cards above the front one are negative): offsets measured on the reference stack.
const Y = [0, 108, 189.432, 251.567, 299.577];
const SHADE = [0, 0.3, 0.4, 0.5, 0.6];
const N = SITES.length; // 8 → slots −3…+4, +4 is the hidden one
const slot = (i: number, active: number) => { let k = (((active - i) % N) + N) % N; if (k > 4) k -= N; return k; };
let F = 1; // card width / 864: offsets scale with the card on narrow screens
const pose = (k: number) => ({ y: Math.sign(k) * Y[Math.abs(k)] * F, scale: 0.88 ** Math.abs(k), zIndex: 100 - 10 * Math.abs(k) });

export const sitesHTML = `
<section id="sites" class="sites" data-theme="light">
  <div class="sites__head">
    ${rhHeading(["Histórias contadas", "do começo ao fim"], "h2 sites__title").replace("<h2", "<h2 data-rh")}
    ${rollBtn("Ver portfólio completo", { cls: "btn", href: "#portfolio" })}
  </div>
  <div class="sites__stage" aria-roledescription="carrossel">
    ${STORIES.map(([tag, title, meta, photo]) => `<button class="sites__card" aria-label="${title}"><img src="${img(photo)}" alt="" draggable="false" loading="lazy" decoding="async"/>
      <span class="sites__cap"><span class="sites__tag">${tag}</span><span class="sites__name">${title}</span><span class="sites__meta">${meta}</span></span><span class="sites__shade"></span></button>`).join("")}
  </div>
</section>`;

/*
 * Measured: autoplay while in view, one step every 2.62s; each step 0.9s cubic-bezier(.7,0,.15,1)
 * (fitted, rmse 0.003). Every card moves one slot down: y, scale 0.88^|k| and shade 0.3–0.6 interpolate.
 */
export function initSites() {
  const root = document.querySelector<HTMLElement>("#sites")!;
  const cards = [...root.querySelectorAll<HTMLElement>(".sites__card")];
  const shades = cards.map((c) => c.querySelector<HTMLElement>(".sites__shade")!);
  let active = 0;

  const place = (animate: boolean) => {
    cards.forEach((c, i) => {
      const k = slot(i, active);
      const p = pose(k);
      const vis = Math.abs(k) < 4;
      if (!animate) { gsap.set(c, { ...p, xPercent: -50, yPercent: -50, autoAlpha: vis ? 1 : 0 }); gsap.set(shades[i], { opacity: SHADE[Math.abs(k)] }); return; }
      if (k === -3) gsap.set(c, { ...pose(-4), autoAlpha: 1 }); // wraps from the hidden bottom slot to behind the top
      gsap.set(c, { zIndex: p.zIndex });
      gsap.to(c, { y: p.y, scale: p.scale, duration: 0.9, ease: "sharp", overwrite: "auto",
        onComplete: () => { if (!vis) gsap.set(c, { autoAlpha: 0 }); } });
      gsap.to(shades[i], { opacity: SHADE[Math.abs(k)], duration: 0.9, ease: "sharp", overwrite: "auto" });
    });
  };
  const measure = () => { F = (cards[0].offsetWidth || 864) / 864; };
  measure(); place(false);
  new ResizeObserver(() => { const f = F; measure(); if (f !== F) place(false); }).observe(cards[0]);

  const step = (dir = 1) => { active = (active + dir + N) % N; place(true); };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Ticker-driven timer (pauses with the page): first step 0.78s after entering view, then every 2.62s.
  let timer: gsap.core.Tween | null = null;
  const loop = (delay: number) => { timer = gsap.delayedCall(delay, () => { step(1); loop(2.62); }); };
  const start = (delay = 0.78) => { stop(); loop(delay); };
  const stop = () => timer?.kill();
  ScrollTrigger.create({ trigger: root, start: "top bottom", end: "bottom top", onToggle: (s) => (s.isActive ? start() : stop()) });

  // Drag sideways to step by hand; autoplay restarts after.
  const stage = root.querySelector<HTMLElement>(".sites__stage")!;
  let x0: number | null = null;
  stage.addEventListener("pointerdown", (e) => { x0 = e.clientX; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener("pointerup", (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) { step(dx < 0 ? 1 : -1); start(2.62); }
  });
}
