import gsap from "gsap";

// Circular slider: 16 cards on a large circle whose top sits at the middle of the stage.
// Measured on the reference (sandbox page at 1440×1147, virtual clock):
//  arrow  one step (22.5°), elastic.out(1, 0.8) over 1.0s at the default duration setting (0.6)
//  drag   0.0347°/px at the default curve; on release it glides to the next step in the throw direction
//         (velocity × 0.54s, power3.out 0.75s)
export type SliderOptions = {
  movement: "snap" | "free";
  duration: number;   // panel value, 0.3–1.4 (0.6 = 1.0s of elastic, as on the reference)
  ease: string;
  curve: number;      // 1–12; circle diameter = (13 − curve) × card width
  autoplay: number;   // ms between steps, 0 = off
};

export const DEFAULTS: SliderOptions = { movement: "snap", duration: 0.6, ease: "elastic.out(1,0.8)", curve: 5, autoplay: 0 };

const COUNT = 16;
const STEP = 360 / COUNT;
const CARD_W = 340;
const CARD_H = (CARD_W * 4) / 3;

export function circularSlider(wrap: HTMLElement, images: string[], opts: SliderOptions = { ...DEFAULTS }) {
  wrap.classList.add("cslider");
  wrap.innerHTML = `<div class="cslider__ring">${Array.from({ length: COUNT }, (_, i) =>
    `<div class="cslider__item"><img src="${images[i % images.length]}" alt="" draggable="false"/></div>`).join("")}</div>
    <div class="cslider__controls">
      <button class="cslider__arrow" data-dir="-1" aria-label="Anterior"><svg viewBox="0 0 16 16"><polyline points="10 4 6 8 10 12"/></svg></button>
      <button class="cslider__arrow" data-dir="1" aria-label="Próximo"><svg viewBox="0 0 16 16"><polyline points="6 4 10 8 6 12"/></svg></button>
    </div>`;
  const items = [...wrap.querySelectorAll<HTMLElement>(".cslider__item")];
  const state = { rot: 0 };
  let target = 0;

  const radius = () => ((13 - opts.curve) * CARD_W) / 2;
  const render = () => {
    const R = radius(), cx = wrap.clientWidth / 2, top = wrap.clientHeight / 2;
    items.forEach((el, i) => {
      const a = i * STEP + state.rot;
      const rad = (a * Math.PI) / 180;
      const x = cx + R * Math.sin(rad) - CARD_W / 2;
      const y = top + R - R * Math.cos(rad) - CARD_H / 2;
      el.style.transform = `translate(${x}px, ${y}px) rotate(${a}deg)`;
    });
  };

  const go = (to: number, duration: number, ease: string) => {
    target = to;
    gsap.to(state, { rot: to, duration, ease, overwrite: true, onUpdate: render });
  };
  const step = (dir: number) => go(Math.round(target / STEP) * STEP - dir * STEP, (opts.duration / 0.6) * 1.0, opts.ease);

  wrap.querySelectorAll<HTMLElement>(".cslider__arrow").forEach((b) => b.addEventListener("click", () => { step(+b.dataset.dir!); restartAutoplay(); }));

  // Drag: rotation follows the pointer; release keeps the throw velocity.
  let x0 = 0, rot0 = 0, lastX = 0, lastT = 0, vel = 0, dragging = false;
  const degPerPx = () => 0.0347 * (8 / (13 - opts.curve));
  wrap.addEventListener("pointerdown", (e) => {
    if ((e.target as HTMLElement).closest(".cslider__arrow")) return;
    dragging = true; x0 = lastX = e.clientX; lastT = performance.now(); vel = 0;
    gsap.killTweensOf(state); rot0 = state.rot; wrap.setPointerCapture(e.pointerId); wrap.classList.add("is-dragging");
  });
  wrap.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const now = performance.now(), dt = Math.max(1, now - lastT);
    vel = 0.8 * ((e.clientX - lastX) / dt) + 0.2 * vel; // px/ms, smoothed
    lastX = e.clientX; lastT = now;
    state.rot = rot0 + (e.clientX - x0) * degPerPx() / scaleOf(wrap); target = state.rot; render();
  });
  const release = () => {
    if (!dragging) return;
    dragging = false; wrap.classList.remove("is-dragging");
    const throwDeg = (vel * 1000 * 0.54 * degPerPx()) / scaleOf(wrap);
    let to = state.rot + throwDeg;
    if (opts.movement === "snap") {
      const moved = state.rot - rot0;
      to = Math.round(to / STEP) * STEP;
      if (to === Math.round(rot0 / STEP) * STEP && Math.abs(moved) > 2) to += Math.sign(moved) * STEP;
    }
    go(to, 0.75, "power3.out");
    restartAutoplay();
  };
  wrap.addEventListener("pointerup", release);
  wrap.addEventListener("pointercancel", release);

  let auto: gsap.core.Tween | null = null;
  const restartAutoplay = () => {
    auto?.kill(); auto = null;
    if (opts.autoplay > 0) auto = gsap.delayedCall(opts.autoplay / 1000, function tick() { step(1); auto = gsap.delayedCall(opts.autoplay / 1000, tick); });
  };

  new ResizeObserver(render).observe(wrap);
  render();
  return {
    set(p: Partial<SliderOptions>) { Object.assign(opts, p); if ("curve" in p) render(); if ("autoplay" in p) restartAutoplay(); },
    get options() { return { ...opts }; },
  };
}

/** The stage is drawn at design size and scaled down with a transform; pointer deltas need the same scale. */
function scaleOf(el: HTMLElement) {
  return el.getBoundingClientRect().width / el.offsetWidth || 1;
}
