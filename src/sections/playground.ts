import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { rhHeading, rollBtn } from "../lib/ui";
import { img } from "../lib/photos";
import "./playground.css";

// Editing lab: drag the divider to compare a simulated raw file with the delivered photo, then change
// the look and fine-tune it. Same grid and panel as before (stage 8 cols, intro + panel + foot 4 cols).
//
// The "before" side is the same photo pushed flat with CSS filters (low contrast, low saturation,
// lifted exposure): Unsplash only has finished photos, so the raw file is simulated and the stage says so.

type Look = { sat: number; con: number; bri: number; sepia: number; hue: number; fade: number };
const NATURAL: Look = { sat: 1, con: 1, bri: 1, sepia: 0, hue: 0, fade: 0 };
const RAW: Look = { sat: 0.62, con: 0.74, bri: 1.07, sepia: 0.04, hue: 0, fade: 0.06 };
const LOOKS: Record<string, Look> = {
  "Assinatura Âmbar": { sat: 1.06, con: 1.08, bri: 1.01, sepia: 0.16, hue: -5, fade: 0.03 },
  "Filme quente": { sat: 0.88, con: 0.92, bri: 1.04, sepia: 0.3, hue: -9, fade: 0.1 },
  "Preto e branco": { sat: 0, con: 1.18, bri: 1.01, sepia: 0, hue: 0, fade: 0.02 },
  "Natural": NATURAL,
};
const PHOTOS: Record<string, string> = { "Casamento": "cas-07", "Retrato": "ret-05", "Marca": "mar-08" };

const filter = (l: Look, exposure = 0) =>
  `saturate(${l.sat}) contrast(${l.con}) brightness(${(l.bri * (1 + exposure * 0.22)).toFixed(3)}) sepia(${l.sepia}) hue-rotate(${l.hue}deg)`;
const mix = (a: Look, b: Look, t: number): Look =>
  Object.fromEntries(Object.keys(a).map((k) => [k, a[k as keyof Look] + (b[k as keyof Look] - a[k as keyof Look]) * t])) as Look;

const chev = `<svg viewBox="0 0 12 12" class="pg-dd__chev"><polyline points="3 4.5 6 7.5 9 4.5"/></svg>`;
const dropdown = (key: string, label: string, value: string, opts: string[], wide = false) =>
  `<li class="pg-row"><span class="pg-row__label">${label}</span>
    <div class="pg-dd${wide ? " pg-dd--wide" : ""}" data-key="${key}">
      <button type="button" class="pg-dd__btn" aria-label="${label}" aria-expanded="false"><span>${value}</span>${chev}</button>
      <ul class="pg-dd__menu">${opts.map((o) => `<li><button type="button" data-v="${o}">${o}</button></li>`).join("")}</ul>
    </div></li>`;
const range = (key: string, label: string, min: number, max: number, step: number, value: number, fmt: (v: number) => string) =>
  `<li><div class="pg-range" data-key="${key}" style="--p:${(value - min) / (max - min)}">
    ${[1, 2, 3, 4, 5, 6, 7].map((k) => `<span class="pg-range__tick" style="left:${k * 12.5}%"></span>`).join("")}
    <div class="pg-range__fill"></div><span class="pg-range__handle"><span></span></span>
    <div class="pg-range__text"><span>${label}</span><span class="pg-range__val">${fmt(value)}</span></div>
    <input type="range" aria-label="${label}" min="${min}" max="${max}" step="${step}" value="${value}"/>
  </div></li>`;

const FMT: Record<string, (v: number) => string> = {
  intensity: (v) => `${v}%`,
  temp: (v) => (v > 0 ? `+${v}` : String(v)),
  exposure: (v) => (v > 0 ? `+${v.toFixed(1)}` : v.toFixed(1)),
  grain: (v) => `${v}%`,
};
const START = { intensity: 100, temp: 0, exposure: 0, grain: 15 };

// Film grain: a tiny SVG turbulence tile, blended over the "after" side.
const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 1.4 -.2"/></filter><rect width="160" height="160" filter="url(#n)"/></svg>`)}")`;

const first = PHOTOS["Casamento"];
export const playgroundHTML = `
<section id="playground" class="pg" data-theme="dark">
  <span id="edicao" class="pg__anchor" aria-hidden="true"></span>
  <div class="container pg__grid">
    <div class="pg__stage">
      <div class="lab" style="--x:50%; --grain:${GRAIN}">
        <div class="lab__layer lab__after"><img src="${img(first)}" alt="Foto editada" draggable="false" loading="lazy" decoding="async"/><span class="lab__fade"></span><span class="lab__temp"></span><span class="lab__grain"></span></div>
        <div class="lab__layer lab__before"><img src="${img(first)}" alt="" draggable="false" loading="lazy" decoding="async"/><span class="lab__fade"></span></div>
        <span class="lab__tag lab__tag--l">Antes</span><span class="lab__tag lab__tag--r">Depois</span>
        <div class="lab__handle" role="slider" tabindex="0" aria-label="Comparar antes e depois" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">
          <span class="lab__knob"><svg viewBox="0 0 24 24"><polyline points="9 7 4 12 9 17"/><polyline points="15 7 20 12 15 17"/></svg></span>
        </div>
        <p class="lab__note">Arquivo cru simulado para demonstração</p>
        <span class="lab__shutter" aria-hidden="true"></span>
      </div>
    </div>
    <div class="pg__cell pg__intro">
      ${rhHeading(["Veja a edição acontecer."], "pg__title").replace("<h2", "<h2 data-rh")}
      <p class="muted" data-lines>Arraste o divisor para comparar o arquivo cru com a foto entregue. Depois troque o estilo e ajuste do seu jeito.</p>
      <a class="pg__link" href="#investimento"><span class="pg__dot"></span><span>Conhecer o serviço de edição</span></a>
    </div>
    <div class="pg__cell pg__panel">
      <p class="pg__panel-title">Ajustes</p>
      <ul class="pg__rows">
        ${dropdown("photo", "Foto", "Casamento", Object.keys(PHOTOS))}
        ${dropdown("look", "Estilo", "Assinatura Âmbar", Object.keys(LOOKS), true)}
        ${range("intensity", "Intensidade", 0, 100, 1, START.intensity, FMT.intensity)}
        ${range("temp", "Temperatura", -50, 50, 1, START.temp, FMT.temp)}
        ${range("exposure", "Exposição", -1, 1, 0.1, START.exposure, FMT.exposure)}
        ${range("grain", "Grão", 0, 100, 1, START.grain, FMT.grain)}
      </ul>
    </div>
    <div class="pg__cell pg__foot">
      <div class="pg__avail"><span class="muted">Presets para</span><span class="pg__chips"><span>Lightroom</span><span>Celular</span><span>Desktop</span></span></div>
      ${rollBtn("Ver presets", { cls: "btn", href: "#presets" })}
    </div>
  </div>
</section>`;

export function initPlayground() {
  const root = document.querySelector<HTMLElement>("#playground")!;
  const lab = root.querySelector<HTMLElement>(".lab")!;
  const handle = lab.querySelector<HTMLElement>(".lab__handle")!;
  const imgs = lab.querySelectorAll<HTMLImageElement>("img");
  const afterImg = imgs[0], beforeImg = imgs[1];
  const temp = lab.querySelector<HTMLElement>(".lab__temp")!, grain = lab.querySelector<HTMLElement>(".lab__grain")!;
  const [afterFade, beforeFade] = lab.querySelectorAll<HTMLElement>(".lab__fade");
  // "fade" lifts the blacks: a warm grey screened over the photo
  const lift = (el: HTMLElement, f: number) => { el.style.opacity = String(Math.min(1, f * 7)); };
  const shutter = lab.querySelector<HTMLElement>(".lab__shutter")!;

  const state = { look: "Assinatura Âmbar", ...START };
  const render = () => {
    const l = mix(NATURAL, LOOKS[state.look], state.intensity / 100);
    afterImg.style.filter = filter(l, state.exposure);
    lift(afterFade, l.fade);
    temp.style.background = state.temp >= 0 ? "#ff9a3c" : "#3c8cff";
    temp.style.opacity = String((Math.abs(state.temp) / 50) * 0.55);
    grain.style.opacity = String((state.grain / 100) * 0.6);
  };
  beforeImg.style.filter = filter(RAW);
  lift(beforeFade, RAW.fade);
  render();

  // Divider: pointer drag anywhere on the stage, arrows on the handle.
  const pos = { x: 50 };
  const setX = (x: number) => {
    pos.x = Math.min(100, Math.max(0, x));
    lab.style.setProperty("--x", `${pos.x}%`);
    handle.setAttribute("aria-valuenow", String(Math.round(pos.x)));
  };
  const fromEvent = (e: PointerEvent) => { const r = lab.getBoundingClientRect(); setX(((e.clientX - r.left) / r.width) * 100); };
  lab.addEventListener("pointerdown", (e) => {
    gsap.killTweensOf(pos);
    lab.setPointerCapture(e.pointerId); lab.classList.add("is-dragging"); fromEvent(e);
  });
  lab.addEventListener("pointermove", (e) => { if (lab.classList.contains("is-dragging")) fromEvent(e); });
  const end = () => lab.classList.remove("is-dragging");
  lab.addEventListener("pointerup", end); lab.addEventListener("pointercancel", end);
  handle.addEventListener("keydown", (e) => {
    const d = e.key === "ArrowLeft" ? -5 : e.key === "ArrowRight" ? 5 : 0;
    if (d) { e.preventDefault(); gsap.killTweensOf(pos); setX(pos.x + d); }
  });

  // First time the stage is in view: the divider sweeps once to show both sides.
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    ScrollTrigger.create({
      trigger: lab, start: "top 70%", once: true,
      onEnter: () => gsap.timeline({ delay: 0.3, onUpdate: () => setX(pos.x) })
        .to(pos, { x: 78, duration: 0.9, ease: "power3.inOut" })
        .to(pos, { x: 24, duration: 1.1, ease: "power3.inOut" })
        .to(pos, { x: 50, duration: 0.8, ease: "power3.out" }),
    });
  }

  // Photo change: a dark shutter wipes down, the photo swaps, the shutter leaves downwards.
  const swapPhoto = (slug: string) => {
    gsap.timeline()
      .set(shutter, { transformOrigin: "50% 0%" })
      .fromTo(shutter, { scaleY: 0 }, { scaleY: 1, duration: 0.45, ease: "quartInOut" })
      .add(() => { afterImg.src = img(slug); beforeImg.src = img(slug); })
      .set(shutter, { transformOrigin: "50% 100%" }, "+=0.05")
      .to(shutter, { scaleY: 0, duration: 0.55, ease: "quartInOut" });
  };

  root.querySelectorAll<HTMLElement>(".pg-range").forEach((r) => {
    const input = r.querySelector("input")!, val = r.querySelector(".pg-range__val")!;
    const key = r.dataset.key as keyof typeof START;
    input.addEventListener("input", () => {
      const v = +input.value;
      r.style.setProperty("--p", String((v - +input.min) / (+input.max - +input.min)));
      val.textContent = FMT[key](v);
      state[key] = v;
      render();
    });
  });
  root.querySelectorAll<HTMLElement>(".pg-dd").forEach((dd) => {
    const btn = dd.querySelector<HTMLButtonElement>(".pg-dd__btn")!;
    const toggle = (open: boolean) => { dd.classList.toggle("is-open", open); btn.setAttribute("aria-expanded", String(open)); };
    btn.addEventListener("click", () => toggle(!dd.classList.contains("is-open")));
    dd.querySelectorAll<HTMLButtonElement>("[data-v]").forEach((o) => o.addEventListener("click", () => {
      const v = o.dataset.v!;
      btn.querySelector("span")!.textContent = v;
      if (dd.dataset.key === "photo") swapPhoto(PHOTOS[v]);
      else { state.look = v; render(); }
      toggle(false);
    }));
    document.addEventListener("click", (e) => { if (!dd.contains(e.target as Node)) toggle(false); });
  });
}
