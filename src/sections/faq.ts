import gsap from "gsap";
import { rhHeading, rollBtn } from "../lib/ui";
import { splitLines } from "../lib/reveal";
import "./faq.css";

const QA = [
  ["Posso usar em projetos comerciais e de clientes?", "Sim. A licença cobre sites seus e de clientes, sem limite de projetos. Só não vale revender os componentes como biblioteca."],
  ["Como funciona o preço para estúdios?", "O plano Estúdio é por assento, de 2 a 20. Cada assento depois do primeiro sai 10% mais barato, até 40% de desconto. Dá para adicionar ou remover assentos quando quiser, e a cobrança se ajusta no ciclo seguinte. Todos os assentos compartilham a mesma conta, os mesmos favoritos e o mesmo acesso ao servidor MCP."],
  ["O que acontece com o que já publiquei se eu cancelar?", "Tudo o que você já colocou em produção continua funcionando. Você só perde acesso a componentes novos e atualizações."],
  ["Qual é a política de reembolso?", "Se não for o que você esperava, peça o reembolso em até 14 dias e devolvemos o valor integral."],
  ["Funciona com Next.js App Router e Nuxt?", "Funciona. Os componentes limpam tudo ao desmontar, respeitam movimento reduzido e são seguros com SSR e StrictMode."],
  ["Funciona com o meu agente de IA?", "Sim. O servidor MCP entrega o código-fonte real ao agente, então o que ele escreve roda de primeira."],
  ["Existe uma versão gratuita?", "Existe: 22 componentes completos em React, Vue e HTML, e um novo toda semana no seu e-mail."],
  ["Assinantes têm desconto nos Kits?", "Têm. Assinantes da biblioteca pagam menos em qualquer Kit, aplicado automaticamente no checkout."],
];

const icon = `<svg class="macc__icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2v12M2 8h12" stroke="currentColor" stroke-width="1.5"/></svg>`;
const gooFilter = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><filter id="macc-goo" color-interpolation-filters="sRGB" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur in="SourceGraphic" stdDeviation="0"/><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -10"/></filter></defs></svg>`;

export const faqHTML = `
<section id="faq" class="faq" data-theme="dark">
  ${gooFilter}
  <div class="container faq__grid">
    <div class="faq__intro">
      ${rhHeading(["Perguntas,", "respondidas."], "h2-lg").replace("<h2", "<h2 data-rh")}
      <p data-lines>As que aparecem logo antes da compra. A lista completa está na página de FAQ.</p>
      ${rollBtn("Ver todas as perguntas", { cls: "btn btn--brand btn--sm" })}
    </div>
    <div class="faq__list-col">
      <div class="macc">
        ${QA.map(([q, a], i) => `
        <div class="macc__row">
          <div class="macc__goo" aria-hidden="true"><div class="macc__goo-trigger" style="height:56px"></div><div class="macc__goo-panel"></div></div>
          <button class="macc__trigger" type="button" aria-expanded="false" aria-controls="faq-p${i}" id="faq-t${i}">
            <span class="macc__index">${String(i + 1).padStart(2, "0")}</span><span class="macc__q">${q}</span>${icon}
          </button>
          <div class="macc__crisp-trigger" aria-hidden="true"></div>
          <div class="macc__crisp-panel" aria-hidden="true"></div>
          <div class="macc__panel" id="faq-p${i}" role="region" aria-labelledby="faq-t${i}" aria-hidden="true">
            <div class="macc__panel-inner"><p class="macc__answer">${a}</p></div>
          </div>
        </div>`).join("")}
      </div>
    </div>
  </div>
</section>`;

/*
 * Morphing accordion (measured on the reference):
 *  open   panel height / row margin-top / panel tile  → back.out (cubic-bezier(.34,1.56,.64,1)) 0.45s, ~8% overshoot
 *         panel tile: from inset (x4 y4 w-8 h48) under the trigger to y = 56 + 10, h = panel - 26
 *         icon 0 → 135° cubic-bezier(.4,0,.2,1) 0.48s, delay 0.05
 *         answer visible at 0.27s, lines 105% → 0 expo.out 0.5s
 *  close  same props back to rest, expo.out 0.5s; icon 135 → 0 0.45s; answer fades in 0.12s
 *  goo    blur 0 → 9 while moving, 9 → 0 from 0.33s to 0.53s, then filter removed
 */
export function initFaq() {
  // The reference reserves room under the closed list for the tallest answer (+170px at 1440), so opening
  // one never pushes the next section down.
  const col = document.querySelector<HTMLElement>(".faq__list-col")!;
  const reserve = () => {
    const tallest = Math.max(...[...col.querySelectorAll<HTMLElement>(".macc__panel-inner")].map((el) => el.scrollHeight + 10));
    const open = [...col.querySelectorAll<HTMLElement>(".macc__panel")].reduce((h, p) => h + p.offsetHeight, 0);
    col.style.minHeight = `${col.querySelector<HTMLElement>(".macc")!.offsetHeight - open + tallest}px`;
  };
  const blur = document.querySelector<SVGFEGaussianBlurElement>("#macc-goo feGaussianBlur")!;
  const rows = [...document.querySelectorAll<HTMLElement>(".macc__row")].map((row) => {
    const answer = row.querySelector<HTMLElement>(".macc__answer")!;
    const lines = splitLines(answer);
    return {
      row, answer, lines,
      trigger: row.querySelector<HTMLButtonElement>(".macc__trigger")!,
      panel: row.querySelector<HTMLElement>(".macc__panel")!,
      inner: row.querySelector<HTMLElement>(".macc__panel-inner")!,
      tiles: [row.querySelector<HTMLElement>(".macc__crisp-panel")!, row.querySelector<HTMLElement>(".macc__goo-panel")!],
      goo: row.querySelector<HTMLElement>(".macc__goo")!,
      icon: row.querySelector<SVGElement>(".macc__icon")!,
      open: false,
    };
  });
  type Row = (typeof rows)[number];

  const REST = { x: 4, y: 4, width: "calc(100% - 8px)", height: 48 };
  rows.forEach((r) => { gsap.set(r.tiles, REST); gsap.set(r.answer, { opacity: 0 }); gsap.set(r.lines, { yPercent: 105 }); });

  // One shared filter: blur up while anything moves, then melt back to crisp edges.
  const gooProxy = { v: 0 };
  let gooTl: gsap.core.Timeline | null = null;
  const pulseGoo = (r: Row[]) => {
    r.forEach((x) => (x.goo.style.filter = "url(#macc-goo)"));
    gooTl?.kill();
    gooTl = gsap.timeline({ onUpdate: () => blur.setAttribute("stdDeviation", gooProxy.v.toFixed(3)),
      onComplete: () => rows.forEach((x) => (x.goo.style.filter = "none")) })
      .to(gooProxy, { v: 9, duration: 0.15, ease: "power1.out" }, 0)
      .to(gooProxy, { v: 0, duration: 0.2, ease: "power1.inOut" }, 0.33);
  };

  const open = (r: Row) => {
    r.open = true;
    r.trigger.setAttribute("aria-expanded", "true"); r.panel.setAttribute("aria-hidden", "false");
    const h = r.inner.offsetHeight + 10; // inner + its 10px margin
    const back = "back.out(1.7)", d = 0.45;
    gsap.killTweensOf([r.panel, r.row, ...r.tiles, r.icon, r.answer, ...r.lines]);
    gsap.to(r.panel, { height: h, duration: d, ease: back });
    gsap.to(r.row, { marginTop: 16, duration: d, ease: back });
    gsap.to(r.tiles, { x: 0, y: 66, width: "100%", height: h - 26, duration: d, ease: back });
    gsap.to(r.icon, { rotate: 135, duration: 0.48, ease: "std", delay: 0.05 });
    gsap.set(r.answer, { opacity: 1, delay: 0.27 });
    gsap.fromTo(r.lines, { yPercent: 105 }, { yPercent: 0, duration: 0.5, ease: "expo.out", delay: 0.27, stagger: 0.03 });
  };
  const close = (r: Row) => {
    r.open = false;
    r.trigger.setAttribute("aria-expanded", "false"); r.panel.setAttribute("aria-hidden", "true");
    const ease = "expo.out", d = 0.5;
    gsap.killTweensOf([r.panel, r.row, ...r.tiles, r.icon, r.answer, ...r.lines]);
    gsap.to(r.panel, { height: 0, duration: d, ease });
    gsap.to(r.row, { marginTop: 0, duration: d, ease });
    gsap.to(r.tiles, { ...REST, duration: d, ease });
    gsap.to(r.icon, { rotate: 0, duration: 0.45, ease: "std" });
    gsap.to(r.answer, { opacity: 0, duration: 0.12, ease: "power1.out" });
    gsap.set(r.lines, { yPercent: 105, delay: 0.12 });
  };

  rows.forEach((r) => r.trigger.addEventListener("click", () => {
    const others = rows.filter((x) => x !== r && x.open);
    pulseGoo([r, ...others]);
    others.forEach(close);
    r.open ? close(r) : open(r);
  }));
  reserve();
  addEventListener("resize", reserve);
}
