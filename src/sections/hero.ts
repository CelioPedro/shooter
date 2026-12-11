import gsap from "gsap";
import { rollBtn } from "../lib/ui";
import { img } from "../lib/photos";
import { splitLines } from "../lib/reveal";
import type { HeroGrid } from "../lib/hero-grid";

// three.js lives in its own chunk; the request starts as soon as this module loads, in parallel with the
// page, and the grid only has to be ready by 0.98s, when it first shows.
const gridModule = import("../lib/hero-grid");
import "./hero.css";

// Cards on the 3D wall: one photo per card, label underneath. Mixed niches so every row shows all three.
const WALL: [string, string][] = [
  ["Casamento · Ana & Léo", "cas-04"], ["Retrato · Júlia", "ret-01"], ["Marca · Café Orla", "mar-07"],
  ["Casamento na serra", "cas-07"], ["Ensaio de casal", "ret-06"], ["Editorial · Atelier Vento", "mar-11"],
  ["Cerimônia · Bia & Davi", "cas-03"], ["Retrato de estúdio", "ret-11"], ["Gastronomia · Casa Brasa", "mar-06"],
  ["Festa · Mari & Rô", "cas-15"], ["Produto · Lumi Skin", "mar-12"],
];
const CARDS = WALL.map(([label]) => label);
const AVATARS = ["ava-04", "ava-01", "ava-05", "ava-02", "ava-03"];
const STATS: [string, string][] = [["12", "anos de estrada"], ["340+", "casamentos"], ["1.200", "retratos"], ["90", "marcas atendidas"], ["48 h", "para a prévia"]];

export const heroHTML = `
<section id="hero" class="hero" data-theme="dark">
  <div class="hero__gl" aria-hidden="true"></div>
  <ul class="sr-only">${CARDS.map((c) => `<li><a href="#portfolio">${c}</a></li>`).join("")}</ul>
  <div class="container hero__copy">
    <div>
      <h1 class="h1 hero__title" aria-label="Fotografia autoral para casamentos, retratos e marcas.">${["Fotografia autoral para", "casamentos, retratos e marcas."]
        .map((l) => `<span class="rh-line" aria-hidden="true"><span class="rh-text">${l}</span><span class="rh-bar rh-bar--brand"></span><span class="rh-bar rh-bar--fg"></span></span>`).join("<br>")}</h1>
      <p class="hero__lead">Direção leve, luz natural e edição feita à mão, do primeiro contato à galeria entregue. Baseada em Curitiba, com agenda para viagens em todo o Brasil.</p>
      <div class="hero__ctas">${rollBtn("Agendar conversa", { cls: "btn btn--brand", href: "#contato" })}${rollBtn("Ver portfólio", { cls: "btn", href: "#portfolio" })}</div>
      <div class="hero__proof"><ul>${AVATARS.map((a, i) => `<li style="z-index:${5 - i}"><img src="${img(a, "sm")}" alt="" width="32" height="32"/></li>`).join("")}</ul><p><b>Nota 4,9</b> de mais de 180 clientes</p></div>
    </div>
    <div class="hero__clients"><p>Em números</p><ul>${STATS.map(([n, l]) => `<li><span><b>${n}</b> ${l}</span></li>`).join("")}</ul></div>
  </div>
</section>`;

/*
 * Load sequence measured on the reference (t = 0 at navigation, virtual clock):
 *   0.22  headline bars clear (fg, then brand +0.02), power2.inOut 0.34s
 *   0.44  lead lines rise 100% → 0, power3.out 0.6s, stagger 0.05
 *   0.46  copy block rises from the centre to its place, "sharp" 1.08s
 *   0.58  buttons fade up 16px, power2.out 0.7s
 *   0.68  avatars scale 0.5 → 1 and fade, power4.out 0.62s, stagger 0.05; caption at 0.93
 *   0.73  "em números" fades up 16px; stats rise from below their mask from 0.75, stagger 0.083, power2.out 0.65s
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
    grid = heroGrid(glHost, WALL.map(([, slug]) => img(slug, "sm")), CARDS);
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
