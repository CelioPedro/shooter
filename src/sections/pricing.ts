import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { rhHeading, rollBtn } from "../lib/ui";
import "./pricing.css";

type Billing = "quarterly" | "yearly";
// Our own prices (BRL).
const SOLO = { yearly: 39.9, quarterly: 49.9, old: 59.9 };
const STUDIO_SEAT = { yearly: 34.9, quarterly: 44.9, old: 54.9 };
const seatPrice = (b: Billing, seats: number) => {
  // every seat after the first is 10% cheaper, capped at 40% (same rule as the reference)
  const base = STUDIO_SEAT[b];
  let total = base;
  for (let s = 2; s <= seats; s++) total += base * (1 - Math.min(0.4, 0.1 * (s - 1)));
  return total / seats;
};
const fmt = (v: number) => v.toFixed(2).replace(".", ","); // "39,90"
const money = (v: number) => `R$ ${fmt(v)}`;

const cube = (stroke: string) => `<svg viewBox="0 0 120 80" width="132" height="88" fill="none" stroke="${stroke}" stroke-width="1"><path d="M60 8 92 24 60 40 28 24Z"/><path d="M28 24v28l32 16 32-16V24M60 40v28"/><path d="M4 52 60 80l56-28L60 24Z" opacity=".45"/></svg>`;

const priceHTML = (id: string) => `<span class="price" data-price="${id}" aria-live="polite"></span>`;

export const pricingHTML = `
<section id="pricing" class="pricing" data-theme="light">
  <div class="container">
    <div class="pricing__head">
      <div>
        ${rhHeading(["Todos os componentes.", "R$ 39,90 por mês."], "h2-lg").replace("<h2", "<h2 data-rh")}
        <div class="pricing__social"><span class="avatars"><span></span><span></span><span></span><span></span><span></span></span>Junte-se a quem entrega</div>
      </div>
      <div class="billing">
        <div class="billing__seg" role="radiogroup" aria-label="Cobrança">
          <span class="billing__pill" aria-hidden="true"></span>
          <button type="button" role="radio" aria-checked="false" data-billing="quarterly">Trimestral</button>
          <button type="button" role="radio" aria-checked="true" data-billing="yearly">Anual</button>
        </div>
        <div class="billing__save" aria-hidden="true"><div><button type="button" data-billing="yearly"><span class="ping"></span>Economize até 30% no anual</button></div></div>
      </div>
    </div>

    <div class="plans">
      <article class="plan plan--solo">
        <div class="plan__top"><span>Solo</span><span class="plan__badge">Mais popular</span></div>
        <div class="plan__art">${cube("#fff")}</div>
        <div>
          <div class="plan__price">
            <div style="display:flex;align-items:baseline">${priceHTML("solo")}<span class="price__old">R$ ${fmt(SOLO.old)}</span><span class="price__per">/mês</span></div>
            <div class="swap plan__billed"><span data-b="yearly">R$ ${fmt(SOLO.yearly * 12)} por ano</span><span data-b="quarterly">R$ ${fmt(SOLO.quarterly * 3)} por trimestre</span></div>
          </div>
          <div class="swap plan__free"><span data-b="yearly">2 meses grátis</span><span data-b="quarterly">&nbsp;</span></div>
        </div>
        <p class="plan__desc">Para quem desenvolve sozinho ou como freelancer.</p>
        <ul><li>Todos os 187 componentes</li><li>55 lançados nos últimos 30 dias</li><li class="dim">React, Vue e HTML</li><li class="dim">Servidor MCP para Cursor e Claude Code</li><li class="dim">Componentes novos assim que saem</li><li class="dim">Documentação e suporte</li></ul>
        ${rollBtn("Assinar Solo")}
      </article>

      <article class="plan">
        <div class="plan__top"><span>Estúdio, por assento</span></div>
        <div class="plan__art">${cube("#ff4f12")}</div>
        <div>
          <div class="plan__price">
            <div style="display:flex;align-items:baseline">${priceHTML("studio")}<span class="price__old">R$ ${fmt(STUDIO_SEAT.old)}</span><span class="price__per">/mês</span></div>
            <div class="swap plan__billed"><span data-b="yearly" data-studio-total="yearly"></span><span data-b="quarterly" data-studio-total="quarterly"></span></div>
          </div>
          <div class="swap plan__free"><span data-b="yearly">3 meses grátis</span><span data-b="quarterly">&nbsp;</span></div>
        </div>
        <div class="seats"><button type="button" data-seat="-1" aria-label="Menos um assento">−</button><span><b data-seats>2</b> assentos</span><button type="button" data-seat="1" aria-label="Mais um assento">+</button></div>
        <p class="plan__desc">Para estúdios e times que entregam para clientes. Cada assento depois do primeiro custa menos.</p>
        <ul><li>Tudo do Solo, para cada assento</li><li>10% a menos por assento extra, até 40%</li><li class="dim">Adicione ou remova assentos quando quiser</li><li class="dim">MCP para o time todo</li><li class="dim">Suporte prioritário</li></ul>
        ${rollBtn("Assinar Estúdio", { cls: "btn btn--ghost" })}
      </article>

      <article class="plan plan--kits">
        <div class="kit">
          <div class="plan__top"><span>Kit Revelação</span></div>
          <div class="price">R$ 249<span class="price__old">R$ 499</span><span class="price__per">pagamento único</span></div>
          <p class="plan__desc">Preloaders e heros, feitos como um sistema. 13 componentes.</p>
          ${rollBtn("Quero o Kit Revelação", { cls: "btn btn--ghost" })}
        </div>
        <div class="kit">
          <div class="plan__top"><span>Kit Menu</span></div>
          <div class="price">R$ 249<span class="price__old">R$ 499</span><span class="price__per">pagamento único</span></div>
          <p class="plan__desc">Navegação do site, feita como um sistema. 10 componentes.</p>
          ${rollBtn("Quero o Kit Menu", { cls: "btn btn--ghost" })}
        </div>
      </article>
    </div>
  </div>
</section>`;

/** Render a price as static chars + one roller column per digit. Returns the roller columns and their targets. */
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
    } else {
      const s = document.createElement("span"); s.textContent = ch; s.setAttribute("aria-hidden", "true"); el.append(s);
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
  const save = root.querySelector<HTMLElement>(".billing__save")!;
  const soloEl = root.querySelector<HTMLElement>('[data-price="solo"]')!;
  const studioEl = root.querySelector<HTMLElement>('[data-price="studio"]')!;
  const seatsEl = root.querySelector<HTMLElement>("[data-seats]")!;
  let billing: Billing = "yearly";
  let seats = 2;

  const studioTotals = () => {
    root.querySelectorAll<HTMLElement>("[data-studio-total]").forEach((s) => {
      const b = s.dataset.studioTotal as Billing;
      const total = seatPrice(b, seats) * seats * (b === "yearly" ? 12 : 3);
      s.textContent = `R$ ${fmt(total)} por ${b === "yearly" ? "ano" : "trimestre"}`;
    });
  };
  studioTotals();

  // Swap labels: the active billing sits at 0, the other one off-mask.
  const swaps = [...root.querySelectorAll<HTMLElement>(".swap")];
  swaps.forEach((sw) => sw.querySelectorAll<HTMLElement>("[data-b]").forEach((s) => gsap.set(s, { yPercent: s.dataset.b === billing ? 0 : 110 })));

  const placePill = (btn: HTMLElement, animate: boolean) => {
    const box = { x: btn.offsetLeft, y: btn.offsetTop, width: btn.offsetWidth, height: btn.offsetHeight };
    animate ? gsap.to(pill, { ...box, duration: 0.233, ease: "quartInOut", delay: 0.05 }) : gsap.set(pill, box);
  };
  placePill(seg.querySelector('[aria-checked="true"]')!, false);

  // Prices roll in when the cards enter the viewport (same roll as a billing change).
  renderPrice(soloEl, money(SOLO[billing])); renderPrice(studioEl, money(seatPrice(billing, seats)));
  ScrollTrigger.create({ trigger: root.querySelector(".plans"), start: "top 85%", once: true,
    onEnter: () => { rollTo(soloEl, money(SOLO[billing]), 0.05); rollTo(studioEl, money(seatPrice(billing, seats)), 0.05); } });

  const setBilling = (b: Billing) => {
    if (b === billing) return;
    const dir = b === "quarterly" ? -1 : 1; // quarterly sits left: labels come from above
    billing = b;
    seg.querySelectorAll<HTMLElement>("[role=radio]").forEach((r) => r.setAttribute("aria-checked", String(r.dataset.billing === b)));
    placePill(seg.querySelector('[aria-checked="true"]')!, true);
    save.classList.toggle("is-open", b === "quarterly");
    save.setAttribute("aria-hidden", String(b !== "quarterly"));
    swaps.forEach((sw) => sw.querySelectorAll<HTMLElement>("[data-b]").forEach((s) => {
      const on = s.dataset.b === b;
      gsap.to(s, on ? { startAt: { yPercent: 110 * dir }, yPercent: 0, duration: 0.56, ease: "std", delay: 0.05 }
                    : { yPercent: -110 * dir, duration: 0.56, ease: "std", delay: 0.05 });
    }));
    rollTo(soloEl, money(SOLO[b])); rollTo(studioEl, money(seatPrice(b, seats)));
  };
  root.querySelectorAll<HTMLElement>("[data-billing]").forEach((btn) => btn.addEventListener("click", () => setBilling(btn.dataset.billing as Billing)));

  root.querySelectorAll<HTMLButtonElement>("[data-seat]").forEach((btn) => btn.addEventListener("click", () => {
    const next = Math.min(20, Math.max(2, seats + +btn.dataset.seat!));
    if (next === seats) return;
    seats = next;
    seatsEl.textContent = String(seats);
    studioTotals();
    rollTo(studioEl, money(seatPrice(billing, seats)), 0);
  }));
}
