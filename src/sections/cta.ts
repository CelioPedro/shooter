import { rhHeading, rollBtn } from "../lib/ui";
import { thumb } from "../lib/thumbs";
import "./cta.css";

// Two rings of 24 cards (one every 15°) half off-screen on each side, turning once every 90s.
// Sizes follow the reference's formula (3 grid columns + margin, ×1.2/1.1); see cta.css.
const ring = (side: "l" | "r") =>
  `<div class="cta__ring cta__ring--${side}" aria-hidden="true"><div class="cta__spin">${Array.from({ length: 24 }, (_, i) =>
    `<div class="cta__card" style="--a:${i * 15}deg"><img src="${thumb((i * 5 + (side === "r" ? 11 : 0)) % 97)}" alt="" loading="lazy"/></div>`).join("")}</div></div>`;

export const ctaHTML = `
<section id="cta" class="cta" data-theme="dark">
  ${ring("l")}${ring("r")}
  <div class="container cta__inner">
    ${rhHeading(["Dê ao seu próximo site", "animação de premiação"], "h2 cta__title").replace("<h2", '<h2 data-rh="section"')}
    <p class="cta__lead" data-lines>187 componentes em React, Vue e HTML, feitos do jeito que entregamos para clientes exigentes.</p>
    <div class="cta__actions">
      ${rollBtn("Quero acesso", { cls: "btn btn--brand" })}
      ${rollBtn("Pegar 22 componentes grátis", { cls: "btn" })}
    </div>
  </div>
</section>`;

export function initCta() {
  // Pure CSS animation; pause it while the section is far off screen to save work.
  const root = document.querySelector<HTMLElement>("#cta")!;
  new IntersectionObserver(([e]) => root.classList.toggle("is-off", !e.isIntersecting), { rootMargin: "50% 0px" }).observe(root);
}
