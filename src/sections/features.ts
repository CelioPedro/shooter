import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { rhHeading, rollBtn } from "../lib/ui";
import { img } from "../lib/photos";
import "./features.css";

// Services: same 12-column rail and spans as before (5·4·3 / 3·4·5); each card shows a photo of the
// service. Hover: the photo eases in (scale 1.06, "sharp" 0.9s) and the "Ver pacotes" link slides up.
type Card = { title: string; text: string; span: number; photo: string; tag: string };
const CARDS: Card[] = [
  { title: "Casamentos", tag: "A partir de R$ 5.900", photo: "cas-14", span: 5,
    text: "Do making of à festa, com segundo fotógrafo, prévia em 48 horas e galeria completa em até 45 dias." },
  { title: "Ensaios e retratos", tag: "A partir de R$ 890", photo: "ret-08", span: 4,
    text: "Casal, família, gestante ou pessoal, em estúdio ou na luz natural de um lugar que tenha a ver com você." },
  { title: "Retrato corporativo", tag: "A partir de R$ 450", photo: "ret-12", span: 3,
    text: "Retratos para LinkedIn, equipes e imprensa, no seu escritório ou no estúdio." },
  { title: "Produtos e marcas", tag: "A partir de R$ 1.800", photo: "mar-03", span: 3,
    text: "Still, lifestyle e campanha para e-commerce, catálogo e redes." },
  { title: "Gastronomia", tag: "A partir de R$ 1.500", photo: "mar-09", span: 4,
    text: "Pratos, ambiente e equipe para cardápios, delivery e lançamentos de restaurantes e cafés." },
  { title: "Edição e presets", tag: "A partir de R$ 6 por foto", photo: "bts-02", span: 5,
    text: "Tratamento de imagens para fotógrafos e clientes, e packs de presets com o meu estilo para Lightroom." },
];

export const featuresHTML = `
<section id="features" class="feat" data-theme="dark">
  <span id="servicos" class="feat__anchor" aria-hidden="true"></span>
  <div class="container feat__inner">
    ${rhHeading(["Do sim ao lançamento,", "cada história com sua luz."], "h2 feat__title").replace("<h2", "<h2 data-rh")}
    <div class="feat__rail">
      ${CARDS.map((c, i) => `
      <article class="feat__card" style="--span:${c.span}" data-card="${i}">
        <div class="feat__art"><img src="${img(c.photo, c.span >= 5 ? "lg" : "sm")}" alt="${c.title}" loading="lazy"/></div>
        <div class="feat__copy">
          <h3>${c.title}</h3><p>${c.text}</p>
          <span class="feat__tag">${c.tag}</span>
        </div>
      </article>`).join("")}
    </div>
    <div class="feat__cta">${rollBtn("Ver pacotes e valores", { cls: "btn", href: "#investimento" })}</div>
  </div>
</section>`;

export function initFeatures() {
  const root = document.querySelector<HTMLElement>("#features")!;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!reduce) root.querySelectorAll<HTMLElement>(".feat__card").forEach((el) => {
    const photo = el.querySelector("img")!;
    el.addEventListener("pointerenter", () => gsap.to(photo, { scale: 1.06, duration: 0.9, ease: "sharp", overwrite: true }));
    el.addEventListener("pointerleave", () => gsap.to(photo, { scale: 1, duration: 0.9, ease: "sharp", overwrite: true }));
  });

  // CTA: hidden 16px low, rises in once the rail is in view.
  const cta = root.querySelector<HTMLElement>(".feat__cta")!;
  gsap.set(cta, { y: 16, autoAlpha: 0 });
  ScrollTrigger.create({ trigger: cta, start: "top 90%", once: true,
    onEnter: () => gsap.to(cta, { y: 0, autoAlpha: 1, duration: 0.6, ease: "power3.out" }) });
}
