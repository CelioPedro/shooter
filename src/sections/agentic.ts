import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { rhHeading, rollBtn } from "../lib/ui";
import { orb } from "../lib/orb";
import "./agentic.css";

// Integration tabs: each turns the orbit of labels and rolls the orb to another view of its painting.
const TOOLS = [
  { name: "Claude Code", icon: `<path d="M8 1.5 9.4 6.6 14.5 8 9.4 9.4 8 14.5 6.6 9.4 1.5 8 6.6 6.6Z"/>`,
    text: "Rode uma vez no terminal, entre com sua conta Shooter e peça o que precisar.", cta: "Copiar comando", tag: "button" },
  { name: "Cursor", icon: `<path d="M8 1 14 4.5v7L8 15 2 11.5v-7Z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 8 14 4.5M8 8v7M8 8 2 4.5" stroke="currentColor" stroke-width="1.4"/>`,
    text: "Um clique adiciona o servidor ao Cursor; depois é só entrar com sua conta Shooter.", cta: "Adicionar ao Cursor", tag: "a" },
  { name: "VS Code", icon: `<path d="M11.5 1.5 14.5 3v10l-3 1.5L4 9 1.5 11 .5 10.3V5.7L1.5 5 4 7Z" fill="none" stroke="currentColor" stroke-width="1.3"/>`,
    text: "Um clique adiciona o servidor ao VS Code; depois é só entrar com sua conta Shooter.", cta: "Adicionar ao VS Code", tag: "a" },
];
const icon = (t: (typeof TOOLS)[number], cls = "") => `<svg class="${cls}" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">${t.icon}</svg>`;

export const agenticHTML = `
<section id="agentic" class="agt" data-theme="dark">
  <div class="container agt__grid">
    <div class="agt__copy">
      ${rhHeading(["Feito para", "codar com agentes."], "h2-lg agt__title").replace("<h2", "<h2 data-rh")}
      <div class="agt__tools">
        <div class="agt__tabs" role="tablist">
          <span class="agt__pill"></span>
          ${TOOLS.map((t, i) => `<button class="agt__tab" role="tab" aria-selected="${i === 0}">${icon(t, "agt__ico")}<span>${t.name}</span></button>`).join("")}
        </div>
        <button class="agt__help" aria-label="Como funciona"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 6a2 2 0 1 1 2.8 1.8C8.3 8 8 8.4 8 9v.5"/><circle cx="8" cy="12" r=".6" fill="currentColor"/></svg></button>
      </div>
      <div class="agt__panels">
        ${TOOLS.map((t, i) => `<div class="agt__panel"${i ? ' style="opacity:0;visibility:hidden"' : ""}>
          <p class="lead muted">${t.text}</p>
          ${rollBtn(t.cta, { cls: "btn btn--sm", tag: t.tag })}
        </div>`).join("")}
      </div>
      <figure class="agt__quote">
        <blockquote class="lead">“O Shooter virou parte do meu fluxo. A biblioteca cresce toda semana, tudo é bem desenhado e fácil de ajustar — e ainda conversa com meu agente. Virou o primeiro lugar onde procuro quando um projeto pede movimento.”</blockquote>
        <figcaption><span class="agt__logo" aria-hidden="true">LV</span><span><strong>Lia Valente</strong><span class="muted">Fundadora, Estúdio Valente</span></span></figcaption>
      </figure>
    </div>
    <div class="agt__orbit">
      <svg viewBox="0 0 100 100" class="agt__ring" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="none" stroke="currentColor" stroke-opacity=".15" vector-effect="non-scaling-stroke"/></svg>
      <span class="agt__mark" aria-hidden="true"></span>
      <div class="agt__orb"><span class="agt__orb-fallback"></span><canvas></canvas></div>
      <div class="agt__labels">${TOOLS.map((t) => `<button class="agt__label" tabindex="-1" aria-label="${t.name}">${icon(t)}<span>${t.name}</span></button>`).join("")}</div>
    </div>
  </div>
</section>`;

/*
 * Measured on the reference (tab click at t=0):
 *   pill       slides to the tab, 0.2s sine.inOut at +0.12s
 *   panels     old fades 0.15s (y −8), new fades in 0.3s from y +8 at +0.1s, power2.out
 *   labels     orbit turns 120°/step, power3.inOut 0.65s at +0.15s; active label opacity 1, others 0.55 (0.25s)
 *   orb        view glides, paint stirs and a ring runs out (see orb.ts)
 */
export function initAgentic() {
  const root = document.querySelector<HTMLElement>("#agentic")!;
  const tabs = [...root.querySelectorAll<HTMLElement>(".agt__tab")];
  const pill = root.querySelector<HTMLElement>(".agt__pill")!;
  const panels = [...root.querySelectorAll<HTMLElement>(".agt__panel")];
  const labels = [...root.querySelectorAll<HTMLElement>(".agt__label")];
  const orbit = root.querySelector<HTMLElement>(".agt__orbit")!;
  const canvas = root.querySelector<HTMLCanvasElement>(".agt__orb canvas")!;
  const ball = orb(canvas);
  if (ball) root.querySelector(".agt__orb")!.classList.add("is-gl");

  let active = 0;
  const turn = { a: 0 }; // orbit rotation in steps
  const placeLabels = () => {
    const R = orbit.clientWidth / 2 + 16;
    labels.forEach((l, i) => {
      const a = (((i - turn.a) * 120) * Math.PI) / 180, s = Math.sin(a), c = Math.cos(a);
      l.style.transform = `translate(${R * s}px, ${-R * c}px) translate(${-50 + 50 * s}%, ${-50 - 50 * c}%)`;
    });
  };
  const placePill = (i: number, animate: boolean) => {
    const t = tabs[i];
    const v = { x: t.offsetLeft, width: t.offsetWidth, height: t.offsetHeight };
    if (animate) gsap.to(pill, { ...v, duration: 0.2, ease: "sine.inOut", delay: 0.12, overwrite: true });
    else gsap.set(pill, v);
  };
  labels.forEach((l, i) => gsap.set(l, { opacity: i === 0 ? 1 : 0.55 }));
  placeLabels(); placePill(0, false);
  new ResizeObserver(() => { placeLabels(); placePill(active, false); }).observe(orbit);

  const select = (i: number) => {
    if (i === active) return;
    const prev = active; active = i;
    tabs.forEach((t, k) => t.setAttribute("aria-selected", String(k === i)));
    placePill(i, true);
    gsap.to(panels[prev], { autoAlpha: 0, y: -8, duration: 0.15, ease: "power2.out", overwrite: true });
    gsap.fromTo(panels[i], { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.out", delay: 0.1, overwrite: true });
    // shortest way round to the new step
    let to = i; while (to - turn.a > 1.5) to -= 3; while (to - turn.a < -1.5) to += 3;
    gsap.to(turn, { a: to, duration: 0.65, ease: "power3.inOut", delay: 0.12, overwrite: true, onUpdate: placeLabels });
    labels.forEach((l, k) => gsap.to(l, { opacity: k === i ? 1 : 0.55, duration: 0.25, ease: "power2.out", overwrite: true }));
    ball?.setView(i);
  };
  tabs.forEach((t, i) => t.addEventListener("click", () => select(i)));
  labels.forEach((l, i) => l.addEventListener("click", () => select(i)));
  canvas.parentElement!.addEventListener("click", (e) => {
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 2 - 1, y = 1 - ((e.clientY - r.top) / r.height) * 2;
    if (x * x + y * y <= 1) ball?.ring(x, y);
  });

  // The testimonial rises in once the section is in view.
  const fig = root.querySelector(".agt__quote")!;
  gsap.set(fig, { autoAlpha: 0, y: 16 });
  ScrollTrigger.create({ trigger: fig, start: "top 90%", once: true, onEnter: () => gsap.to(fig, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out" }) });
}
