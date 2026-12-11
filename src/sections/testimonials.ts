import gsap from "gsap";
import { rhHeading } from "../lib/ui";
import { splitLines } from "../lib/reveal";
import { img } from "../lib/photos";
import "./testimonials.css";

// Demo quotes (fictional clients), one per niche.
const ITEMS = [
  { quote: "A gente estava nervosa com as fotos e ela deixou tudo leve. Hoje olho o álbum e lembro do cheiro das flores, da música, de quem estava do lado. É exatamente o nosso dia.", name: "Marina Alves", role: "Casou em Gramado, 2026", photo: "ava-04", brand: "Casamento" },
  { quote: "Precisava de fotos novas para o lançamento da coleção e recebi uma campanha inteira. A direção de arte, a luz e a edição deram ao produto o valor que a gente sabia que ele tinha, e as vendas na primeira semana mostraram isso.", name: "Rafael Costa", role: "Fundador, Atelier Vento", photo: "ava-01", brand: "Marca" },
  { quote: "Nunca gostei de me ver em foto. Saí do ensaio rindo e, quando a galeria chegou, mandei para a família inteira. Primeira vez que me reconheço numa imagem.", name: "Júlia Prado", role: "Ensaio pessoal, Curitiba", photo: "ava-05", brand: "Retrato" },
];

const arrow = (dir: "l" | "r") =>
  `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="${dir === "l" ? "M10 3 5 8l5 5" : "M6 3l5 5-5 5"}" fill="currentColor"/></svg>`;

export const testimonialsHTML = `
<section id="testimonials" class="testi" data-theme="light">
  <div class="container testi__grid">
    <div class="testi__side">
      ${rhHeading(["Quem já viveu", "a experiência."], "h2-lg").replace("<h2", "<h2 data-rh")}
      <div class="testi__nav">
        <button class="testi__btn" data-dir="-1" aria-label="Depoimento anterior">${arrow("l")}</button>
        <button class="testi__btn" data-dir="1" aria-label="Próximo depoimento">${arrow("r")}</button>
      </div>
    </div>
    <figure class="testi__fig">
      <blockquote class="testi__quotes" aria-live="polite">
        ${ITEMS.map((t, i) => `<p class="testi__quote" ${i ? 'aria-hidden="true"' : ""}><span class="testi__indent" aria-hidden="true"></span>${t.quote}</p>`).join("")}
      </blockquote>
      <figcaption class="testi__cap">
        <div class="testi__avatar">${ITEMS.map((t, i) => `<span style="opacity:${i ? 0 : 1}"><img src="${img(t.photo, "sm")}" alt=""/></span>`).join("")}</div>
        <div class="testi__who">
          <div class="swap testi__name">${ITEMS.map((t) => `<span>${t.name}</span>`).join("")}</div>
          <div class="swap testi__role">${ITEMS.map((t) => `<span>${t.role}</span>`).join("")}</div>
        </div>
        <div class="testi__brand">${ITEMS.map((t, i) => `<span style="opacity:${i ? 0 : 1}">${t.brand}</span>`).join("")}</div>
      </figcaption>
    </figure>
  </div>
</section>`;

/**
 * Swap (measured on the reference, t from click):
 *   old lines / name / role  0 → -110%   0.6s cubic-bezier(.4,0,.2,1), start +0.07s
 *   new lines / name / role  +110% → 0  same curve, start +0.35s, lines staggered 0.03s
 *   avatar + brand mark      crossfade 0.77s same curve
 */
export function initTestimonials() {
  const root = document.querySelector<HTMLElement>("#testimonials")!;
  const quotes = [...root.querySelectorAll<HTMLElement>(".testi__quote")];
  const lines = quotes.map((q) => splitLines(q));
  const names = [...root.querySelectorAll<HTMLElement>(".testi__name > span")];
  const roles = [...root.querySelectorAll<HTMLElement>(".testi__role > span")];
  const avatars = [...root.querySelectorAll<HTMLElement>(".testi__avatar > span")];
  const brands = [...root.querySelectorAll<HTMLElement>(".testi__brand > span")];

  // Everything but the first item sits below its mask.
  lines.forEach((ls, i) => i && gsap.set(ls, { yPercent: 110 }));
  [names, roles].forEach((set) => set.forEach((el, i) => i && gsap.set(el, { yPercent: 110 })));

  let cur = 0;
  let busy: gsap.core.Timeline | null = null;
  const go = (dir: 1 | -1) => {
    if (busy?.isActive()) return;
    const next = (cur + dir + ITEMS.length) % ITEMS.length;
    const out = -110 * dir, inFrom = 110 * dir;
    const ease = "std", d = 0.6;
    busy = gsap.timeline()
      .to(lines[cur], { yPercent: out, duration: d, ease, stagger: 0.02 }, 0.02)
      .to([names[cur], roles[cur]], { yPercent: out, duration: d, ease }, 0.02)
      .fromTo(lines[next], { yPercent: inFrom }, { yPercent: 0, duration: d, ease, stagger: 0.03 }, 0.3)
      .fromTo([names[next], roles[next]], { yPercent: inFrom }, { yPercent: 0, duration: d, ease }, 0.3)
      .to([avatars[cur], brands[cur]], { opacity: 0, duration: 0.77, ease }, 0.05)
      .to([avatars[next], brands[next]], { opacity: 1, duration: 0.77, ease }, 0.05);
    quotes[cur].setAttribute("aria-hidden", "true");
    quotes[next].removeAttribute("aria-hidden");
    cur = next;
  };
  root.querySelectorAll<HTMLButtonElement>(".testi__btn").forEach((b) => b.addEventListener("click", () => go(+b.dataset.dir! as 1 | -1)));
}
