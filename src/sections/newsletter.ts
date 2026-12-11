import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { isoSVG } from "../lib/iso";
import { rhHeading, rollBtn } from "../lib/ui";
import { thumb } from "../lib/thumbs";
import "./newsletter.css";

// Upward speed of each column in px/s, measured on the reference (11 columns, 260px wide, rotated −15°).
const SPEEDS = [24.9, 18, 25.8, 13.9, 29.8, 19.9, 23.9, 15.9, 27.8, 21.9, 16.9];
const PER_LOOP = 6; // unique thumbs per column; content repeats 4× so the wrap is seamless
const LOOP = PER_LOOP * (260 * (804 / 1280) + 16); // 1075.8px, matches the reference wrap

const col = (c: number) =>
  `<div class="news__col">${Array.from({ length: PER_LOOP * 4 }, (_, i) =>
    `<div class="news__thumb"><img src="${thumb((c * 5 + (i % PER_LOOP) * 7) % 97)}" alt="" loading="lazy"/></div>`).join("")}</div>`;

// Closed box illustration over the form, same build as the reference's.
const BOX = isoSVG([{ x: 0, y: 0, w: 1, d: 1, z: 0, h: 0.4 }], [-110.6, -120, 221.2, 194]);

export const newsletterHTML = `
<section id="newsletter" class="news" data-theme="dark">
  <div class="news__bg" aria-hidden="true"><div class="news__grid">${SPEEDS.map((_, c) => col(c)).join("")}</div></div>
  <div class="news__veil" aria-hidden="true"></div>
  <div class="news__fade" aria-hidden="true"></div>
  <div class="container news__inner">
    <div class="news__card">
      <div class="news__art">${BOX}</div>
      ${rhHeading(["Um componente grátis toda semana."], "h2-lg").replace("<h2", "<h2 data-rh")}
      <p class="news__lead">Toda semana, um componente pronto para produção no seu e-mail, em React, Vue e HTML, com o mesmo padrão que entregamos para marcas de verdade. Leve 22 deles agora mesmo, sem cadastrar cartão.</p>
      <form class="news__form" onsubmit="return false">
        <input type="email" placeholder="voce@estudio.com" aria-label="E-mail" required />
        <div class="news__row">
          <label><input type="checkbox" required /> Concordo com a <a href="#">política de privacidade</a></label>
          ${rollBtn("Quero o primeiro grátis", { cls: "btn btn--brand btn--sm", tag: "submit" })}
        </div>
      </form>
    </div>
  </div>
</section>`;

/** Columns drift upward at their own speed while the section is on screen (time-based, not scroll-linked). */
export function initNewsletter() {
  const root = document.querySelector<HTMLElement>("#newsletter")!;
  const cols = [...root.querySelectorAll<HTMLElement>(".news__col")];
  const offset = cols.map((_, i) => -((i * 397 + 506) % LOOP)); // staggered start so columns don't line up
  const setY = cols.map((c) => gsap.quickSetter(c, "y", "px"));
  offset.forEach((o, i) => setY[i](o));
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const tick = (_t: number, dt: number) => {
    cols.forEach((_, i) => {
      offset[i] -= (SPEEDS[i] * dt) / 1000;
      if (offset[i] <= -LOOP) offset[i] += LOOP;
      setY[i](offset[i]);
    });
  };
  ScrollTrigger.create({ trigger: root, start: "top bottom", end: "bottom top",
    onToggle: (s) => (s.isActive ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)) });
}
