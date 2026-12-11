import gsap from "gsap";
import { rhHeading, rollBtn } from "../lib/ui";
import { splitLines } from "../lib/reveal";
import { whatsappHref } from "../lib/site";
import "./faq.css";

const QA = [
  ["Com quanto tempo de antecedência devo reservar?", "Casamentos costumam ser reservados de 8 a 14 meses antes. Ensaios e trabalhos para marcas, com 2 a 4 semanas. Se a sua data estiver próxima, vale perguntar mesmo assim."],
  ["Como funciona o pagamento?", "Fechamos com contrato e um sinal de 30% para reservar a data. O restante pode ser parcelado em até 10 vezes no cartão e precisa estar quitado até o dia do evento ou da sessão. Ensaios também podem ser pagos via Pix. Para marcas, emito nota fiscal e aceito faturamento em 30 dias depois da entrega."],
  ["Quantas fotos eu recebo?", "Depende do pacote: em média de 600 a 800 em um casamento de 10 horas e 60 em um ensaio completo. Entrego só as melhores, todas editadas."],
  ["Em quanto tempo recebo as fotos?", "A prévia chega em 48 horas. A galeria completa leva até 30 dias para ensaios e até 45 para casamentos."],
  ["Você atende fora de Curitiba?", "Atendo todo o Brasil e também no exterior. Para viagens, somo deslocamento e hospedagem ao pacote, sem taxa extra."],
  ["Vou receber os arquivos RAW?", "Nos meus trabalhos, não: a edição faz parte da assinatura. No serviço de edição para fotógrafos, claro, os arquivos são todos seus."],
  ["Posso usar as fotos nas redes da minha marca?", "Pode. Todo pacote para marcas inclui licença de uso por 2 anos em redes, site e e-commerce. Mídia paga e impressa entram como extra."],
  ["E se chover no dia do ensaio?", "Remarcamos sem custo, ou aproveitamos a chuva se você topar. Já saíram fotos lindas assim."],
];

const icon = `<svg class="macc__icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2v12M2 8h12" stroke="currentColor" stroke-width="1.5"/></svg>`;
const gooFilter = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><filter id="macc-goo" color-interpolation-filters="sRGB" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur in="SourceGraphic" stdDeviation="0"/><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -10"/></filter></defs></svg>`;

export const faqHTML = `
<section id="faq" class="faq" data-theme="dark">
  ${gooFilter}
  <div class="container faq__grid">
    <div class="faq__intro">
      ${rhHeading(["Dúvidas", "frequentes."], "h2-lg").replace("<h2", "<h2 data-rh")}
      <p data-lines>As que mais aparecem antes de fechar. Se faltar alguma, é só me chamar.</p>
      ${rollBtn("Falar no WhatsApp", { cls: "btn btn--brand btn--sm", href: whatsappHref() })}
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
