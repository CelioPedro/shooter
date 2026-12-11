import { rhHeading, rollBtn } from "../lib/ui";
import { thumb } from "../lib/thumbs";
import { SITE, whatsappHref } from "../lib/site";
import "./cta.css";

// Two rings of 24 cards (one every 15°) half off-screen on each side, turning once every 90s.
// Sizes follow the reference's formula (3 grid columns + margin, ×1.2/1.1); see cta.css.
const ring = (side: "l" | "r") =>
  `<div class="cta__ring cta__ring--${side}" aria-hidden="true"><div class="cta__spin">${Array.from({ length: 24 }, (_, i) =>
    `<div class="cta__card" style="--a:${i * 15}deg"><img src="${thumb((i * 5 + (side === "r" ? 11 : 0)) % 97)}" alt="" loading="lazy"/></div>`).join("")}</div></div>`;

export const ctaHTML = `
<section id="cta" class="cta" data-theme="dark">
  <span id="contato" class="cta__anchor" aria-hidden="true"></span>
  ${ring("l")}${ring("r")}
  <div class="container cta__inner">
    ${rhHeading(["Vamos contar a", "sua próxima história?"], "h2 cta__title").replace("<h2", '<h2 data-rh="section"')}
    <p class="cta__lead" data-lines>Conte a data, o lugar e o que você imagina. Respondo em até 24 horas com disponibilidade e uma proposta.</p>
    <form class="cta__form" novalidate>
      <label><span>Seu nome</span><input name="nome" autocomplete="name" required /></label>
      <label><span>WhatsApp</span><input name="whats" type="tel" inputmode="tel" autocomplete="tel" placeholder="(41) 9 0000-0000" required /></label>
      <label><span>Tipo de trabalho</span><select name="tipo" required><option value="">Escolha</option><option>Casamento</option><option>Ensaio ou retrato</option><option>Marca ou produto</option><option>Edição de fotos</option></select></label>
      <label><span>Data (se já tiver)</span><input name="data" type="date" /></label>
      <div class="cta__actions">
        ${rollBtn("Pedir proposta", { cls: "btn btn--brand", tag: "submit" })}
        ${rollBtn("Chamar no WhatsApp", { cls: "btn", href: whatsappHref() })}
      </div>
      <p class="cta__done" role="status" hidden>Recebido! Esta é uma página de demonstração, então nada foi enviado. No site real, a resposta chega no seu WhatsApp.</p>
    </form>
    <p class="cta__mail">Prefere e-mail? <a href="mailto:${SITE.email}">${SITE.email}</a></p>
  </div>
</section>`;

export function initCta() {
  // Pure CSS animation; pause it while the section is far off screen to save work.
  const root = document.querySelector<HTMLElement>("#cta")!;
  // Demo form: validates in the browser and shows a confirmation; nothing leaves the page.
  const form = root.querySelector<HTMLFormElement>(".cta__form")!;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    form.querySelector<HTMLElement>(".cta__done")!.hidden = false;
    form.reset();
  });
  new IntersectionObserver(([e]) => root.classList.toggle("is-off", !e.isIntersecting), { rootMargin: "50% 0px" }).observe(root);
}
