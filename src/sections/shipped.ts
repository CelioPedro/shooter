import gsap from "gsap";
import { rhHeading } from "../lib/ui";
import { img } from "../lib/photos";
import "./shipped.css";

// Recent work: [label, photo]. Mixed niches, in delivery order.
const WORK: [string, string][] = [
  ["Ana & Léo · Serra Gaúcha", "cas-01"], ["Júlia · Retrato", "ret-01"], ["Ateliê Ouro · Perfumes", "mar-02"], ["Bia & Davi · Festa", "cas-09"],
  ["Clara & Teo · Ensaio", "ret-06"], ["Casa Brasa · Cardápio", "mar-06"], ["Marina · Making of", "cas-13"], ["Rafael · Estúdio", "ret-09"],
  ["Atelier Vento · Editorial", "mar-10"], ["Lu & Rô · Brinde", "cas-11"], ["Nina · Luz natural", "ret-03"], ["Relojoaria Norte · Produto", "mar-01"],
  ["Gabi & Caio · Preto e branco", "cas-05"], ["Lia & Tom · Ensaio", "ret-07"], ["Lumi Skin · Linha rosa", "mar-12"], ["Vila Pinho · Recepção", "cas-12"],
  ["Sofia · Retrato", "ret-04"], ["Padaria Trigo · Cardápio", "mar-07"], ["Pedro · Noivo", "cas-02"], ["Lumi Skin · Maquiagem", "mar-14"],
];
const NAMES = WORK.map(([n]) => n);
const N = NAMES.length;

/*
 * Coverflow measured on the reference (1440×900):
 *  slot k: x = 201.739·(1−0.89^|k|)/0.11, y = x·tan15°, rotate 7.5°·(1−0.7^|k|), scale 0.89^|k|, all mirrored for k<0;
 *          plate pad 16·0.55^|k| (active plate +32px lower, under the label); shade 0 then 0.3 + 0.1(|k|−1).
 *  arrow / card click: one step 0.7s "sharp" (.7,0,.15,1); label out 0.38s sharp, next label in 0.64s sharp at +0.35s.
 *  drag: 275px per slot at --ss-w 576, follows the pointer; release throws velocity×0.54s, rounds, expo.out 1.08s.
 */
const W = 576, H = W * 0.628;
const slotPose = (k: number) => {
  const a = Math.abs(k), s = Math.sign(k);
  const x = (201.739 * (1 - 0.89 ** a)) / 0.11;
  return { x: s * x, y: s * x * Math.tan(Math.PI / 12), r: s * 7.5 * (1 - 0.7 ** a), sc: 0.89 ** a,
    pad: 16 * 0.55 ** a, extra: a === 0 ? 32 : 0, shade: a === 0 ? 0 : Math.min(1, 0.3 + 0.1 * (a - 1)) };
};
type Pose = ReturnType<typeof slotPose>;
// Each property moves linearly between whole slots, exactly like per-card tweens from slot to slot.
const pose = (k: number): Pose => {
  const lo = Math.floor(k), f = k - lo; const A = slotPose(lo), B = slotPose(lo + 1);
  const o = {} as Pose; for (const key in A) (o as any)[key] = (A as any)[key] + ((B as any)[key] - (A as any)[key]) * f; return o;
};
const wrapK = (k: number) => ((((k + N / 2) % N) + N) % N) - N / 2; // [-10, 10)

const arrow = (d: string) => `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="${d}"/></svg>`;

export const shippedHTML = `
<section id="shipped" class="ship" data-theme="dark">
  <span id="portfolio" class="ship__anchor" aria-hidden="true"></span>
  <div class="container ship__head">
    ${rhHeading(["Trabalhos recentes"], "h2").replace("<h2", "<h2 data-rh")}
    <p class="lead muted ship__lead" data-lines>Casamentos, ensaios e campanhas entregues nos últimos meses. Arraste ou use as setas.</p>
  </div>
  <div class="container">
    <div class="ship__stage">
      ${NAMES.map((n, i) => `<a class="ship__card" href="#" aria-label="${n}" draggable="false">
        <span class="ship__plate"></span>
        <span class="ship__img"><img src="${img(WORK[i][1], "sm")}" alt="" draggable="false" loading="lazy"/></span>
        <span class="ship__shade"></span>
        <span class="ship__label"><span><span>${n}</span></span></span>
      </a>`).join("")}
      <div class="ship__nav">
        <button type="button" class="ship__btn" aria-label="Anterior">${arrow("10 4 6 8 10 12")}</button>
        <button type="button" class="ship__btn" aria-label="Próximo">${arrow("6 4 10 8 6 12")}</button>
      </div>
    </div>
  </div>
</section>`;

export function initShipped() {
  const root = document.querySelector<HTMLElement>("#shipped")!;
  const stage = root.querySelector<HTMLElement>(".ship__stage")!;
  const cards = [...stage.querySelectorAll<HTMLElement>(".ship__card")];
  const parts = cards.map((c) => ({
    plate: c.querySelector<HTMLElement>(".ship__plate")!, shade: c.querySelector<HTMLElement>(".ship__shade")!,
    label: c.querySelector<HTMLElement>(".ship__label span span")!,
  }));
  const state = { pos: 0 };
  let active = 0;

  // Poses are measured at a 576px card; on narrow screens every offset scales with the card (CSS sets --ss-w).
  let F = 1;
  const measure = () => { F = (cards[0].offsetWidth || W) / W; };
  const render = () => {
    cards.forEach((c, i) => {
      const k = wrapK(i - state.pos), p = pose(k), pa = parts[i];
      p.x *= F; p.y *= F; p.pad *= F; p.extra *= F;
      c.style.transform = `translate(-50%, -50%) translate(${p.x}px, ${p.y}px) rotate(${p.r}deg) scale(${p.sc})`;
      c.style.zIndex = String(100 - 10 * Math.round(Math.abs(k)));
      c.style.visibility = Math.abs(k) > 9.5 ? "hidden" : "";
      const w = W * F, h = H * F;
      const plate = `translate(${-p.pad}px, ${-p.pad}px) scale(${(w + 2 * p.pad) / w}, ${(h + 2 * p.pad + p.extra) / h})`;
      pa.plate.style.transform = plate; pa.shade.style.transform = plate; pa.shade.style.opacity = String(p.shade);
    });
  };
  parts.forEach((p, i) => gsap.set(p.label, { yPercent: i === 0 ? 0 : 100 }));
  measure(); render();
  new ResizeObserver(() => { measure(); render(); }).observe(cards[0]);

  const showLabel = (i: number, delay: number) => {
    if (i === active) return;
    gsap.to(parts[active].label, { yPercent: 100, duration: 0.38, ease: "sharp", overwrite: true });
    gsap.to(parts[i].label, { yPercent: 0, duration: 0.64, ease: "sharp", delay, overwrite: true });
    active = i;
  };
  const go = (to: number, duration: number, ease: string, labelDelay = 0.35) => {
    gsap.to(state, { pos: to, duration, ease, overwrite: true, onUpdate: render });
    showLabel(((Math.round(to) % N) + N) % N, labelDelay);
  };
  const target = () => Math.round(state.pos);
  const [prev, next] = stage.querySelectorAll<HTMLButtonElement>(".ship__btn");
  prev.addEventListener("click", () => go(target() - 1, 0.7, "sharp"));
  next.addEventListener("click", () => go(target() + 1, 0.7, "sharp"));

  // Drag: the row follows the pointer; release throws with the pointer's velocity and settles on a slot.
  const pxPerSlot = () => (275 / 576) * (stage.querySelector<HTMLElement>(".ship__card")!.offsetWidth || W);
  let x0 = 0, pos0 = 0, lastX = 0, lastT = 0, vel = 0, down = false, moved = false;
  stage.addEventListener("pointerdown", (e) => {
    if ((e.target as HTMLElement).closest(".ship__nav")) return;
    down = true; moved = false; x0 = lastX = e.clientX; lastT = performance.now(); vel = 0; pos0 = state.pos;
  });
  stage.addEventListener("pointermove", (e) => {
    if (!down) return;
    if (!moved && Math.abs(e.clientX - x0) > 4) {
      moved = true; stage.setPointerCapture(e.pointerId); gsap.killTweensOf(state); pos0 = state.pos; x0 = e.clientX;
      gsap.to(parts[active].label, { yPercent: 100, duration: 0.38, ease: "sharp", overwrite: true });
    }
    if (!moved) return;
    const now = performance.now(), dt = Math.max(1, now - lastT);
    vel = 0.8 * ((e.clientX - lastX) / dt) + 0.2 * vel; lastX = e.clientX; lastT = now;
    state.pos = pos0 - (e.clientX - x0) / pxPerSlot(); render();
  });
  const release = () => {
    if (!down) return; down = false;
    if (!moved) return;
    const to = Math.round(state.pos - (vel * 1000 * 0.54) / pxPerSlot());
    const i = ((to % N) + N) % N;
    gsap.to(state, { pos: to, duration: 1.08, ease: "expo.out", overwrite: true, onUpdate: render });
    if (i === active) gsap.to(parts[i].label, { yPercent: 0, duration: 0.64, ease: "sharp", delay: 0.35, overwrite: true });
    else showLabel(i, 0.35);
  };
  stage.addEventListener("pointerup", release);
  stage.addEventListener("pointercancel", release);

  // A click on a side card brings it to the front; a click on the front card follows its link.
  cards.forEach((c, i) => c.addEventListener("click", (e) => {
    if (moved) { e.preventDefault(); moved = false; return; }
    const k = wrapK(i - state.pos);
    if (Math.abs(k) > 0.5) { e.preventDefault(); go(target() + Math.round(k), 0.7, "sharp"); }
  }));
}
