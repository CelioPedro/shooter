import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { rhHeading, rollBtn } from "../lib/ui";
import { img } from "../lib/photos";
import "./pricing.css";

// Investment: a tab per niche (same sliding pill as the old billing toggle). Each of the three cards holds
// one "face" per tab, stacked in one grid cell; changing tab slides the faces and rolls the new prices.
// Prices are demo values (BRL), consistent with the "a partir de" tags on the services cards.

type Main = { name: string; badge: string; photo: string; price: number; per: string; sub: string; note: string; desc: string; items: string[]; dimFrom: number; cta: string };
type Stepper = { name: string; photo: string; unit: [string, string]; min: number; max: number; step: number; def: number;
  total: (n: number) => number; sub: (n: number) => string; desc: string; items: string[]; cta: string };
type Extra = { name: string; price: number; per: string; desc: string; cta: string };
type Tab = { label: string; a: Main; b: Stepper; c: [Extra, Extra] };

const brl = (v: number, dec = 0) => `R$ ${v.toLocaleString("pt-BR", { minimumFractionDigits: dec, maximumFractionDigits: dec })}`;
const unitBrl = (v: number) => brl(v, Number.isInteger(v) ? 0 : 2);
// each extra person is 10% cheaper than the first, capped at 40% (the old seat rule)
const byPerson = (first: number, n: number) => { let t = first; for (let k = 2; k <= n; k++) t += first * (1 - Math.min(0.4, 0.1 * (k - 1))); return Math.round(t); };
const productUnit = (n: number) => Math.round(180 * (1 - Math.min(0.3, (0.05 * (n - 10)) / 5)) * 100) / 100;
const editUnit = (n: number) => Math.max(6, Math.round((12 - 0.04 * (n - 10)) * 100) / 100);

const TABS: Tab[] = [
  { label: "Casamentos",
    a: { name: "Casamento completo", badge: "Mais escolhido", photo: "cas-09", price: 8900, per: "/casamento", sub: "ou 10× de R$ 890", note: "Ensaio pré-wedding incluso",
      desc: "Do making of à festa, para quem quer a história inteira contada.",
      items: ["Até 10 horas de cobertura", "Segundo fotógrafo", "Prévia com 30 fotos em 48 horas", "Galeria online com mais de 600 fotos", "Álbum 30×30 com 40 páginas", "Contrato e sinal de 30%"], dimFrom: 3, cta: "Consultar minha data" },
    b: { name: "Monte por horas", photo: "cas-06", unit: ["hora", "horas"], min: 4, max: 12, step: 1, def: 6,
      total: (n) => 5900 + 650 * (n - 4), sub: () => "R$ 650 por hora extra",
      desc: "Para cerimônias menores, casamentos civis e elopements.",
      items: ["De 4 a 12 horas de cobertura", "Prévia em 48 horas", "Galeria online completa", "Segundo fotógrafo opcional"], cta: "Consultar minha data" },
    c: [{ name: "Álbum de luxo", price: 1900, per: "adicional", desc: "Capa em linho e papel fotográfico, 30×30 com 60 páginas.", cta: "Incluir álbum" },
        { name: "Filme curto", price: 2400, per: "adicional", desc: "Três minutos do dia, editados com trilha licenciada.", cta: "Incluir filme" }] },
  { label: "Retratos",
    a: { name: "Ensaio completo", badge: "Mais escolhido", photo: "ret-05", price: 1490, per: "/ensaio", sub: "ou 5× de R$ 298", note: "Direção de figurino inclusa",
      desc: "Para casais, famílias, gestantes ou um retrato só seu.",
      items: ["2 horas, até 2 locações", "Direção de pose e figurino", "60 fotos editadas", "Galeria online", "5 impressões fine art"], dimFrom: 3, cta: "Agendar ensaio" },
    b: { name: "Retrato corporativo", photo: "ret-12", unit: ["pessoa", "pessoas"], min: 1, max: 30, step: 1, def: 5,
      total: (n) => byPerson(450, n), sub: (n) => `${unitBrl(Math.round(byPerson(450, n) / n))} por pessoa, em média`,
      desc: "No seu escritório ou no estúdio, com luz montada no local.",
      items: ["Fundo neutro ou ambiente", "3 fotos editadas por pessoa", "Entrega em 5 dias úteis", "Cada pessoa a mais custa menos"], cta: "Pedir orçamento" },
    c: [{ name: "Ensaio express", price: 890, per: "/30 minutos", desc: "20 fotos editadas em uma locação. Ideal para perfil e redes.", cta: "Agendar express" },
        { name: "Impressão fine art", price: 180, per: "por foto", desc: "Papel algodão 30×40, assinada e numerada.", cta: "Encomendar" }] },
  { label: "Marcas",
    a: { name: "Campanha", badge: "Mais escolhido", photo: "mar-11", price: 4800, per: "/diária", sub: "ou 4× de R$ 1.200", note: "Pré-produção inclusa",
      desc: "Moda, lifestyle e lançamentos, com direção de arte junto do seu time.",
      items: ["Diária de 8 horas", "Reunião de pré-produção", "40 fotos editadas", "Licença de uso por 2 anos", "Assistente e iluminação"], dimFrom: 3, cta: "Planejar campanha" },
    b: { name: "Fotos de produto", photo: "mar-03", unit: ["produto", "produtos"], min: 10, max: 60, step: 5, def: 20,
      total: (n) => Math.round(productUnit(n) * n), sub: (n) => `${unitBrl(productUnit(n))} por produto`,
      desc: "Still em fundo infinito para e-commerce e catálogo.",
      items: ["Fundo branco ou colorido", "3 ângulos por produto", "Recorte e tratamento", "Entrega em 7 dias úteis"], cta: "Pedir orçamento" },
    c: [{ name: "Gastronomia", price: 1500, per: "/meio período", desc: "Pratos, ambiente e equipe para cardápio e delivery.", cta: "Agendar" },
        { name: "Retrato da equipe", price: 450, per: "/pessoa", desc: "Para o site e a imprensa, no mesmo dia da produção.", cta: "Incluir equipe" }] },
  { label: "Edição",
    a: { name: "Tratamento de casamento", badge: "Para fotógrafos", photo: "bts-02", price: 1200, per: "/evento", sub: "até 800 fotos", note: "Entrega em 10 dias",
      desc: "Seleção, cor e retoque leve no meu estilo, a partir dos seus arquivos RAW.",
      items: ["Seleção das melhores fotos", "Correção de cor e luz", "Retoque leve de pele", "Exportação para a galeria", "Uma rodada de ajustes"], dimFrom: 3, cta: "Enviar meu evento" },
    b: { name: "Retoque por foto", photo: "ret-03", unit: ["foto", "fotos"], min: 10, max: 200, step: 10, def: 50,
      total: (n) => Math.round(editUnit(n) * n), sub: (n) => `${unitBrl(editUnit(n))} por foto`,
      desc: "Retoque avançado de pele, fundo e cor, foto a foto.",
      items: ["Para clientes e fotógrafos", "Pele natural, sem aspecto de plástico", "Entrega em até 5 dias", "Quanto mais fotos, menor o preço"], cta: "Enviar fotos" },
    c: [{ name: "Pack Âmbar · Casamento", price: 97, per: "pagamento único", desc: "12 presets para Lightroom, no desktop e no celular.", cta: "Comprar pack" },
        { name: "Pack Âmbar · Retrato", price: 97, per: "pagamento único", desc: "10 presets para pele, luz natural e estúdio.", cta: "Comprar pack" }] },
];

const priceHTML = (id: string, per: string) =>
  `<div class="plan__amount"><span class="price" data-price="${id}" aria-live="polite"></span><span class="price__per">${per}</span></div>`;
const list = (items: string[], dimFrom = 99) => `<ul>${items.map((t, i) => `<li${i >= dimFrom ? ' class="dim"' : ""}>${t}</li>`).join("")}</ul>`;

const faceA = (t: Tab, i: number) => `<div class="plan__face" data-t="${i}">
  <div class="plan__top"><span>${t.a.name}</span><span class="plan__badge">${t.a.badge}</span></div>
  <div class="plan__art"><img src="${img(t.a.photo, "sm")}" alt="" loading="lazy"/></div>
  <div class="plan__price">${priceHTML(`a${i}`, t.a.per)}<span class="plan__billed">${t.a.sub}</span></div>
  <div class="plan__free">${t.a.note}</div>
  <p class="plan__desc">${t.a.desc}</p>
  ${list(t.a.items, t.a.dimFrom)}
  ${rollBtn(t.a.cta, { href: "#contato" })}
</div>`;
const faceB = (t: Tab, i: number) => `<div class="plan__face" data-t="${i}">
  <div class="plan__top"><span>${t.b.name}</span></div>
  <div class="plan__art"><img src="${img(t.b.photo, "sm")}" alt="" loading="lazy"/></div>
  <div class="plan__price">${priceHTML(`b${i}`, "")}<span class="plan__billed" data-sub="${i}"></span></div>
  <div class="seats" data-stepper="${i}"><button type="button" data-step="-1" aria-label="Menos">−</button><span><b data-n>${t.b.def}</b> <span data-unit>${t.b.unit[1]}</span></span><button type="button" data-step="1" aria-label="Mais">+</button></div>
  <p class="plan__desc">${t.b.desc}</p>
  ${list(t.b.items, 2)}
  ${rollBtn(t.b.cta, { cls: "btn btn--ghost", href: "#contato" })}
</div>`;
const faceC = (t: Tab, i: number) => `<div class="plan__face plan__face--kits" data-t="${i}">${t.c.map((x, k) => `
  <div class="kit">
    <div class="plan__top"><span>${x.name}</span></div>
    ${priceHTML(`c${i}${k}`, x.per)}
    <p class="plan__desc">${x.desc}</p>
    ${rollBtn(x.cta, { cls: "btn btn--ghost", href: "#contato" })}
  </div>`).join("")}
</div>`;

export const pricingHTML = `
<section id="pricing" class="pricing" data-theme="light">
  <span id="investimento" class="pricing__anchor" aria-hidden="true"></span>
  <div class="container">
    <div class="pricing__head">
      <div>
        ${rhHeading(["Investimento claro,", "sem surpresa no final."], "h2-lg").replace("<h2", "<h2 data-rh")}
        <div class="pricing__social"><span class="avatars">${["ava-01", "ava-04", "ava-02", "ava-05", "ava-03"].map((a) => `<img src="${img(a, "sm")}" alt=""/>`).join("")}</span>Contrato, sinal de 30% e o restante até a data.</div>
      </div>
      <div class="billing">
        <div class="billing__seg" role="tablist" aria-label="Tipo de trabalho">
          <span class="billing__pill" aria-hidden="true"></span>
          ${TABS.map((t, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-tab="${i}">${t.label}</button>`).join("")}
        </div>
      </div>
    </div>

    <div class="plans">
      <article class="plan plan--solo"><div class="plan__faces">${TABS.map(faceA).join("")}</div></article>
      <article class="plan"><div class="plan__faces">${TABS.map(faceB).join("")}</div></article>
      <article class="plan plan--kits"><div class="plan__faces">${TABS.map(faceC).join("")}</div></article>
    </div>
  </div>
</section>`;

/** Render a price as static chars + one roller column per digit, resting on the digits. Returns the columns. */
function renderPrice(el: HTMLElement, text: string) {
  el.innerHTML = "";
  el.setAttribute("aria-label", text);
  const cols: { col: HTMLElement; d: number }[] = [];
  for (const ch of text) {
    if (/\d/.test(ch)) {
      const r = document.createElement("span"); r.className = "roller"; r.setAttribute("aria-hidden", "true");
      const col = document.createElement("span"); col.className = "roller__col";
      col.innerHTML = Array.from({ length: 30 }, (_, i) => `<span>${i % 10}</span>`).join("");
      r.append(col); el.append(r); cols.push({ col, d: +ch });
      gsap.set(col, { y: `-${20 + +ch}em` });
    } else {
      const s = document.createElement("span"); s.textContent = ch === " " ? "\u00a0" : ch; s.setAttribute("aria-hidden", "true"); el.append(s);
    }
  }
  return cols;
}

/** Roller (measured): column snaps to 0, then rolls to the digit in the 3rd decade, power2.inOut 0.45s after 0.2s. */
function rollTo(el: HTMLElement, text: string, delay = 0.2) {
  const cols = renderPrice(el, text);
  cols.forEach(({ col, d }) => gsap.fromTo(col, { y: 0 }, { y: `-${20 + d}em`, duration: 0.45, ease: "power2.inOut", delay }));
}

export function initPricing() {
  const root = document.querySelector<HTMLElement>("#pricing")!;
  const seg = root.querySelector<HTMLElement>(".billing__seg")!;
  const pill = root.querySelector<HTMLElement>(".billing__pill")!;
  const tabs = [...seg.querySelectorAll<HTMLElement>("[data-tab]")];
  const faces = (i: number) => [...root.querySelectorAll<HTMLElement>(`.plan__face[data-t="${i}"]`)];
  const priceEl = (id: string) => root.querySelector<HTMLElement>(`[data-price="${id}"]`)!;
  const counts = TABS.map((t) => t.b.def);
  let cur = 0;

  const prices = (i: number) => {
    const t = TABS[i];
    return [[`a${i}`, brl(t.a.price)], [`b${i}`, brl(t.b.total(counts[i]))], [`c${i}0`, brl(t.c[0].price)], [`c${i}1`, brl(t.c[1].price)]] as const;
  };
  const stepperText = (i: number) => {
    const t = TABS[i], n = counts[i], box = root.querySelector<HTMLElement>(`[data-stepper="${i}"]`)!;
    box.querySelector("[data-n]")!.textContent = String(n);
    box.querySelector("[data-unit]")!.textContent = t.b.unit[n === 1 ? 0 : 1];
    box.querySelector<HTMLButtonElement>('[data-step="-1"]')!.disabled = n <= t.b.min;
    box.querySelector<HTMLButtonElement>('[data-step="1"]')!.disabled = n >= t.b.max;
    root.querySelector(`[data-sub="${i}"]`)!.textContent = t.b.sub(n);
  };
  TABS.forEach((_, i) => { prices(i).forEach(([id, txt]) => renderPrice(priceEl(id), txt)); stepperText(i); if (i) gsap.set(faces(i), { autoAlpha: 0 }); });

  const placePill = (btn: HTMLElement, animate: boolean) => {
    const box = { x: btn.offsetLeft, y: btn.offsetTop, width: btn.offsetWidth, height: btn.offsetHeight };
    animate ? gsap.to(pill, { ...box, duration: 0.233, ease: "quartInOut", delay: 0.05 }) : gsap.set(pill, box);
  };
  placePill(tabs[0], false);
  new ResizeObserver(() => placePill(tabs[cur], false)).observe(seg);

  // Prices roll in when the cards enter the viewport.
  ScrollTrigger.create({ trigger: root.querySelector(".plans"), start: "top 85%", once: true,
    onEnter: () => prices(cur).forEach(([id, txt]) => rollTo(priceEl(id), txt, 0.05)) });

  // Tab change: old faces leave towards the side we came from, new ones slide in card by card, prices roll.
  const select = (i: number) => {
    if (i === cur) return;
    const dir = i > cur ? 1 : -1, prev = cur; cur = i;
    tabs.forEach((t, k) => t.setAttribute("aria-selected", String(k === i)));
    placePill(tabs[i], true);
    gsap.to(faces(prev), { autoAlpha: 0, y: -16 * dir, duration: 0.3, ease: "std", overwrite: true });
    gsap.fromTo(faces(i), { autoAlpha: 0, y: 16 * dir }, { autoAlpha: 1, y: 0, duration: 0.56, ease: "std", delay: 0.15, stagger: 0.06, overwrite: true });
    prices(i).forEach(([id, txt]) => rollTo(priceEl(id), txt, 0.2));
  };
  tabs.forEach((t, i) => t.addEventListener("click", () => select(i)));

  root.querySelectorAll<HTMLElement>("[data-stepper]").forEach((box) => {
    const i = +box.dataset.stepper!, t = TABS[i];
    box.querySelectorAll<HTMLButtonElement>("[data-step]").forEach((btn) => btn.addEventListener("click", () => {
      const next = Math.min(t.b.max, Math.max(t.b.min, counts[i] + +btn.dataset.step! * t.b.step));
      if (next === counts[i]) return;
      counts[i] = next;
      stepperText(i);
      rollTo(priceEl(`b${i}`), brl(t.b.total(next)), 0);
    }));
  });
}
