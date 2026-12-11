import { rhHeading, rollBtn } from "../lib/ui";
import { circularSlider, DEFAULTS, type SliderOptions } from "../lib/circular-slider";
import "./playground.css";

// "Try it before you copy it": live circular slider (drawn at 1440 wide and scaled into its cell, like the
// reference's iframe at 0.63125) and a Customize panel that drives it.
const PALETTE = [["#ff4f12", "#1b1a1b"], ["#e8e4dc", "#ff4f12"], ["#1b1a1b", "#e8e4dc"], ["#2f5d50", "#f2efe6"], ["#f2c14e", "#1b1a1b"], ["#6b7cff", "#f4f4f4"], ["#d9d2c5", "#2a292a"], ["#ff8a65", "#2a1a14"]];
const poster = (i: number) => {
  const [bg, fg] = PALETTE[i % PALETTE.length];
  const shape = i % 4 === 0 ? `<circle cx="150" cy="190" r="${70 + (i % 3) * 18}" fill="${fg}"/>`
    : i % 4 === 1 ? `<rect x="70" y="100" width="160" height="${160 + (i % 3) * 20}" fill="${fg}"/>`
    : i % 4 === 2 ? `<path d="M150 70 L250 270 L50 270 Z" fill="${fg}"/>`
    : `<g fill="${fg}">${[0, 1, 2, 3].map((k) => `<rect x="60" y="${90 + k * 50}" width="${180 - k * 30}" height="26"/>`).join("")}</g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><rect width="300" height="400" fill="${bg}"/>${shape}<text x="24" y="360" font-family="Geist,Arial" font-size="22" font-weight="600" fill="${fg}">Shooter ${String(i + 1).padStart(2, "0")}</text><text x="24" y="40" font-family="Geist,Arial" font-size="13" fill="${fg}" opacity=".7">MOTION LAB</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const EASES = ["elastic.out(1,0.8)", "back.out(1.7)", "expo.out", "power3.out", "power2.inOut"];
const MOVES = ["snap", "free"];
const chev = `<svg viewBox="0 0 12 12" class="pg-dd__chev"><polyline points="3 4.5 6 7.5 9 4.5"/></svg>`;
const dropdown = (key: string, label: string, value: string, opts: string[], wide = false) =>
  `<li class="pg-row"><span class="pg-row__label">${label}</span>
    <div class="pg-dd${wide ? " pg-dd--wide" : ""}" data-key="${key}">
      <button type="button" class="pg-dd__btn" aria-label="${label}" aria-expanded="false"><span>${value}</span>${chev}</button>
      <ul class="pg-dd__menu">${opts.map((o) => `<li><button type="button" data-v="${o}">${o}</button></li>`).join("")}</ul>
    </div></li>`;
const range = (key: string, label: string, min: number, max: number, step: number, value: number, ticks = true) =>
  `<li><div class="pg-range" data-key="${key}" style="--p:${(value - min) / (max - min)}">
    ${ticks ? [1, 2, 3, 4, 5, 6, 7].map((k) => `<span class="pg-range__tick" style="left:${k * 12.5}%"></span>`).join("") : ""}
    <div class="pg-range__fill"></div><span class="pg-range__handle"><span></span></span>
    <div class="pg-range__text"><span>${label}</span><span class="pg-range__val">${value}</span></div>
    <input type="range" aria-label="${label}" min="${min}" max="${max}" step="${step}" value="${value}"/>
  </div></li>`;

const icons = {
  html: `<svg viewBox="0 0 16 16"><path d="M2 1h12l-1.1 12.3L8 15l-4.9-1.7z" fill="none" stroke="currentColor"/><path d="M5 5h6l-.4 5L8 11l-2.6-1" fill="none" stroke="currentColor"/></svg>`,
  react: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor"><ellipse cx="8" cy="8" rx="7" ry="2.7"/><ellipse cx="8" cy="8" rx="7" ry="2.7" transform="rotate(60 8 8)"/><ellipse cx="8" cy="8" rx="7" ry="2.7" transform="rotate(120 8 8)"/><circle cx="8" cy="8" r="1" fill="currentColor"/></svg>`,
  vue: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor"><path d="M1 2h3l4 7 4-7h3L8 14z"/><path d="M4.5 2 8 8l3.5-6"/></svg>`,
};

export const playgroundHTML = `
<section id="playground" class="pg" data-theme="dark">
  <div class="container pg__grid">
    <div class="pg__stage"><div class="pg__frame"><div class="pg__demo"></div></div></div>
    <div class="pg__cell pg__intro">
      ${rhHeading(["Teste antes de copiar."], "pg__title")}
      <p class="muted" data-lines>Slider circular, como sai na biblioteca. Arraste e depois mude como ele se comporta.</p>
      <a class="pg__link" href="#"><span class="pg__dot"></span><span>Abrir o componente</span></a>
    </div>
    <div class="pg__cell pg__panel">
      <p class="pg__panel-title">Personalizar</p>
      <ul class="pg__rows">
        ${dropdown("movement", "Movimento", "snap", MOVES)}
        ${range("duration", "Duração", 0.3, 1.4, 0.1, DEFAULTS.duration)}
        ${dropdown("ease", "Ease", DEFAULTS.ease, EASES, true)}
        ${range("curve", "Curva", 1, 12, 0.5, DEFAULTS.curve)}
        ${range("autoplay", "Autoplay", 0, 12000, 500, 0)}
        ${range("mcurve", "Curva no mobile", 3, 12, 0.5, 9, false)}
      </ul>
    </div>
    <div class="pg__cell pg__foot">
      <div class="pg__avail"><span class="muted">Disponível em</span><span class="pg__icons" role="img" aria-label="HTML, React, Vue">${icons.html}${icons.react}${icons.vue}</span></div>
      ${rollBtn("Ver 187 componentes", { cls: "btn" })}
    </div>
  </div>
</section>`;

export function initPlayground() {
  const root = document.querySelector<HTMLElement>("#playground")!;
  const stage = root.querySelector<HTMLElement>(".pg__stage")!;
  const frame = root.querySelector<HTMLElement>(".pg__frame")!;
  // Design size of the demo, as in the reference iframe (1440 × 1146.93 at a 909 × 724 cell).
  // Below 1024px the reference keeps the 1440 design width and switches to the "curve on mobile" value.
  const narrow = matchMedia("(max-width: 1023px)");
  const fit = () => {
    const s = stage.clientWidth / 1440;
    frame.style.transform = `scale(${s})`;
    frame.style.height = `${stage.clientHeight / s}px`;
  };
  new ResizeObserver(fit).observe(stage);
  fit();
  const slider = circularSlider(root.querySelector(".pg__demo")!, Array.from({ length: 16 }, (_, i) => poster(i)));
  const curves = { curve: DEFAULTS.curve, mcurve: 9 };
  const applyCurve = () => slider.set({ curve: narrow.matches ? curves.mcurve : curves.curve });
  narrow.addEventListener("change", () => { fit(); applyCurve(); });
  applyCurve();

  root.querySelectorAll<HTMLElement>(".pg-range").forEach((r) => {
    const input = r.querySelector("input")!, val = r.querySelector(".pg-range__val")!;
    input.addEventListener("input", () => {
      const v = +input.value, p = (v - +input.min) / (+input.max - +input.min);
      r.style.setProperty("--p", String(p));
      val.textContent = r.dataset.key === "autoplay" ? (v ? `${v / 1000}s` : "0") : String(v);
      const key = r.dataset.key!;
      if (key === "curve" || key === "mcurve") { curves[key] = v; applyCurve(); }
      else if (key in DEFAULTS) slider.set({ [key]: v } as Partial<SliderOptions>);
    });
  });
  root.querySelectorAll<HTMLElement>(".pg-dd").forEach((dd) => {
    const btn = dd.querySelector<HTMLButtonElement>(".pg-dd__btn")!;
    const toggle = (open: boolean) => { dd.classList.toggle("is-open", open); btn.setAttribute("aria-expanded", String(open)); };
    btn.addEventListener("click", () => toggle(!dd.classList.contains("is-open")));
    dd.querySelectorAll<HTMLButtonElement>("[data-v]").forEach((o) => o.addEventListener("click", () => {
      btn.querySelector("span")!.textContent = o.dataset.v!;
      slider.set({ [dd.dataset.key!]: o.dataset.v } as Partial<SliderOptions>);
      toggle(false);
    }));
    document.addEventListener("click", (e) => { if (!dd.contains(e.target as Node)) toggle(false); });
  });
}
