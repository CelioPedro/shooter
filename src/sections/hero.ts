import gsap from "gsap";
import { rollBtn } from "../lib/ui";
import { thumb } from "../lib/thumbs";
import { splitLines } from "../lib/reveal";
import type { HeroGrid } from "../lib/hero-grid";

// three.js lives in its own chunk; the request starts as soon as this module loads, in parallel with the
// page, and the grid only has to be ready by 0.98s, when it first shows.
const gridModule = import("../lib/hero-grid");
import "./hero.css";

const CARDS = ["Leque de cartas", "Roda de projetos", "Slider circular", "Malha no scroll", "Pilha de fotos", "Texto cruzado",
  "Wipe em degraus", "Dispersão", "Cartas empilhadas", "Papel rasgado", "Lista de processo"];
const CLIENTS = [
  `<span class="w1">ATELIER<b>LUME</b></span>`, `<span class="w2">nave records</span>`, `<span class="w3">Brasa°</span>`,
  `<span class="w4">MARÉ<br>LAB</span>`, `<span class="w5">PONTO<i>N</i></span>`,
];
const AV = [["#ff4f12", "#ffd2bd"], ["#2f5d50", "#cfe3d9"], ["#6b7cff", "#dfe3ff"], ["#f2c14e", "#3a2c06"], ["#d9d2c5", "#2a292a"]];
const avatar = (i: number) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="${AV[i][0]}"/><circle cx="16" cy="13" r="6" fill="${AV[i][1]}"/><rect x="6" y="21" width="20" height="14" rx="7" fill="${AV[i][1]}"/></svg>`)}`;

export const heroHTML = `
<section id="hero" class="hero" data-theme="dark">
  <div class="hero__gl" aria-hidden="true"></div>
  <ul class="sr-only">${CARDS.map((c) => `<li><a href="#">${c}</a></li>`).join("")}</ul>
  <div class="container hero__copy">
    <div>
      <h1 class="h1 hero__title" aria-label="Dê a qualquer site animação de premiação em minutos.">${["Dê a qualquer site animação", "de premiação em minutos."]
        .map((l) => `<span class="rh-line" aria-hidden="true"><span class="rh-text">${l}</span><span class="rh-bar rh-bar--brand"></span><span class="rh-bar rh-bar--fg"></span></span>`).join("<br>")}</h1>
      <p class="hero__lead">As mesmas animações GSAP que entregamos para marcas exigentes, prontas para React, Vue e HTML. Copie ou use seu agente de IA.</p>
      <div class="hero__ctas">${rollBtn("Quero acesso", { cls: "btn btn--brand" })}${rollBtn("Pegar 22 componentes grátis", { cls: "btn" })}</div>
      <div class="hero__proof"><ul>${AV.map((_, i) => `<li style="z-index:${5 - i}"><img src="${avatar(i)}" alt=""/></li>`).join("")}</ul><p>Junte-se a quem lidera o mercado</p></div>
    </div>
    <div class="hero__clients"><p>Usado em sites de</p><ul>${CLIENTS.map((c) => `<li><span>${c}</span></li>`).join("")}</ul></div>
  </div>
</section>`;

/*
 * Load sequence measured on the reference (t = 0 at navigation, virtual clock):
 *   0.22  headline bars clear (fg, then brand +0.02), power2.inOut 0.34s
 *   0.44  lead lines rise 100% → 0, power3.out 0.6s, stagger 0.05
 *   0.46  copy block rises from the centre to its place, "sharp" 1.08s
 *   0.58  buttons fade up 16px, power2.out 0.7s
 *   0.68  avatars scale 0.5 → 1 and fade, power4.out 0.62s, stagger 0.05; caption at 0.93
 *   0.73  "used on" fades up 16px; logos rise from below their mask from 0.75, stagger 0.083, power2.out 0.65s
 *   0.98  card grid fades in (wrapper 0.3s) and settles: zoom, pan and lens, expo.out 1.6s
 */
export function initHero() {
  const root = document.querySelector<HTMLElement>("#hero")!;
  const copy = root.querySelector<HTMLElement>(".hero__copy")!;
  const glHost = root.querySelector<HTMLElement>(".hero__gl")!;
  const t0 = performance.now();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let grid: HeroGrid | null = null;
  const copyEnd = () => grid?.setCopyEnd((copy.offsetTop + copy.offsetHeight) / root.offsetHeight);
  new ResizeObserver(copyEnd).observe(root);
  gridModule.then(({ heroGrid }) => {
    grid = heroGrid(glHost, CARDS.map((_, i) => thumb(i * 5 + 1)), CARDS);
    copyEnd();
    // Same start as before (0.98s after init) unless the chunk arrived later than that.
    grid?.intro(reduced ? 0 : Math.max(0, 0.98 - (performance.now() - t0) / 1000));
  });

  const lines = splitLines(root.querySelector(".hero__lead")!);
  const fg = root.querySelectorAll(".rh-bar--fg"), brand = root.querySelectorAll(".rh-bar--brand");
  const T = (t: number) => t; // our start lands at navigation time, like the reference clock (measured)
  if (reduced) { gsap.set([fg, brand], { scaleX: 0 }); return; }
  const tl = gsap.timeline();
  tl.set(glHost, { autoAlpha: 0 })
    .set(lines, { yPercent: 100 })
    .set(copy, { y: () => 0.1494 * root.offsetHeight })
    .set(".hero__ctas, .hero__clients > p", { autoAlpha: 0, y: 16 })
    .set(".hero__proof li", { autoAlpha: 0, scale: 0.5 })
    .set(".hero__proof p", { autoAlpha: 0 })
    .set(".hero__clients li > span", { yPercent: 100 })
    .to(fg, { scaleX: 0, duration: 0.34, ease: "power2.inOut" }, T(0.22))
    .to(brand, { scaleX: 0, duration: 0.34, ease: "power2.inOut" }, T(0.24))
    .to(lines, { yPercent: 0, duration: 0.6, ease: "power3.out", stagger: 0.05 }, T(0.44))
    .to(copy, { y: 0, duration: 1.08, ease: "sharp" }, T(0.46))
    .to(".hero__ctas", { autoAlpha: 1, y: 0, duration: 0.7, ease: "power2.out" }, T(0.58))
    .to(".hero__proof li", { autoAlpha: 1, scale: 1, duration: 0.62, ease: "power4.out", stagger: 0.05 }, T(0.68))
    .to(".hero__proof p", { autoAlpha: 1, duration: 0.62, ease: "power4.out" }, T(0.93))
    .to(".hero__clients > p", { autoAlpha: 1, y: 0, duration: 0.7, ease: "power2.out" }, T(0.73))
    .to(".hero__clients li > span", { yPercent: 0, duration: 0.65, ease: "power2.out", stagger: 0.083 }, T(0.75))
    .to(glHost, { autoAlpha: 1, duration: 0.3, ease: "power2.out" }, T(0.98));
}
