import { whatsappHref } from "../lib/site";
import gsap from "gsap";
import type Lenis from "lenis";
import "./header.css";

// Own mark: a target (outer ring, inner ring, crosshair). Three paths, drawn inner → outer like the reference.
const MARK_PATHS = [
  "M13 9a4 4 0 1 1 0 8a4 4 0 1 1 0-8",
  "M13 1.5v7M13 17.5v7M1.5 13h7M17.5 13h7",
  "M13 2a11 11 0 1 1 0 22a11 11 0 1 1 0-22",
];
const markSvg = (pass: string) =>
  `<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="3" data-pass="${pass}" aria-hidden="true">${MARK_PATHS.map((d) => `<path d="${d}"/>`).join("")}</svg>`;

export const headerHTML = `
<div class="strip" data-theme="light">
  <span class="strip__dot" aria-hidden="true"></span>
  <span>Agenda 2027 aberta.</span>
  <span class="strip__muted">Restam 9 datas de casamento entre março e novembro.</span>
  <a href="#contato">Consultar minha data</a>
</div>
<header class="hdr" data-pad="top" data-theme="dark">
  <div class="hdr__bar">
    <a class="hdr__logo" href="/" aria-label="Âmbar — início">
      <span class="hdr__mark">${markSvg("brand")}${markSvg("fg")}</span>
      <span class="hdr__word">Âmbar</span>
      <span class="hdr__by">fotografia &amp; edição</span>
    </a>
    <nav class="hdr__nav" aria-label="Principal">
      <a href="#portfolio">Portfólio</a>
      <a href="#servicos">Serviços</a>
      <a href="#edicao">Edição<span class="hdr__new">Presets</span></a>
      <a href="#processo">Processo</a>
      <a href="#investimento">Investimento</a>
    </nav>
    <div class="hdr__actions">
      <a class="login" href="${whatsappHref()}">WhatsApp</a>
      <a class="btn btn--brand btn--sm" href="#contato">Agendar conversa</a>
    </div>
    <button class="hdr__burger" type="button" aria-label="Abrir menu" aria-expanded="false" aria-controls="hdr-menu"><span></span><span></span></button>
  </div>
</header>
  <div class="hdr__menu" id="hdr-menu" hidden>
    <nav aria-label="Menu">
      ${[["Portfólio", "portfolio"], ["Serviços", "servicos"], ["Edição", "edicao"], ["Processo", "processo"], ["Investimento", "investimento"], ["Contato", "contato"]]
        .map(([l, id]) => `<a href="#${id}">${l}</a>`).join("")}
    </nav>
    <a class="btn btn--brand" href="#contato">Agendar conversa</a>
  </div>`;

const PAD_AT = 54; // bar turns into the inset pill once the strip is gone
const HIDE_AT = 136; // hide on scroll down past this
const SHOW_AFTER = 8; // px of upward scroll before the header comes back

export function initHeader(lenis: Lenis) {
  const hdr = document.querySelector<HTMLElement>(".hdr")!;
  const strip = document.querySelector<HTMLElement>(".strip")!;
  let STRIP_H = strip.offsetHeight;
  new ResizeObserver(() => { STRIP_H = strip.offsetHeight; update(lenis.scroll, 0); }).observe(strip);
  const themed = [...document.querySelectorAll<HTMLElement>("main [data-theme]")];
  let turn = 0; // scroll position where the last downward run ended

  const update = (y: number, dir: number) => {
    hdr.style.setProperty("--strip-offset", `${Math.max(0, STRIP_H - y)}px`);
    hdr.dataset.pad = y > PAD_AT ? "scrolled" : "top";
    if (dir > 0) turn = y;
    if (dir > 0 && y > HIDE_AT) hdr.classList.add("is-hidden");
    else if ((dir < 0 && turn - y >= SHOW_AFTER) || y <= HIDE_AT) hdr.classList.remove("is-hidden");
    document.documentElement.classList.toggle("header-hidden", hdr.classList.contains("is-hidden"));

    // Theme = the section under the middle of the bar.
    const probe = 16 + 36;
    const under = themed.find((s) => { const r = s.getBoundingClientRect(); return r.top <= probe && r.bottom > probe; });
    if (under) hdr.dataset.theme = under.dataset.theme!;
  };
  // Mobile menu: the bar's burger opens a panel under it; links close it.
  const burger = hdr.querySelector<HTMLButtonElement>(".hdr__burger")!;
  const menu = document.querySelector<HTMLElement>(".hdr__menu")!;
  const setMenu = (open: boolean) => {
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    hdr.classList.toggle("is-menu", open); document.documentElement.classList.toggle("menu-open", open);
    if (open) { menu.style.paddingTop = `${hdr.querySelector(".hdr__bar")!.getBoundingClientRect().bottom + 40}px`; menu.hidden = false; lenis.stop(); gsap.fromTo(menu.children, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "power3.out", stagger: 0.05 }); }
    else { menu.hidden = true; lenis.start(); }
  };
  burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", (e) => { if ((e.target as Element).closest("a")) setMenu(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && hdr.classList.contains("is-menu")) { setMenu(false); burger.focus(); } });
  matchMedia("(min-width: 1024px)").addEventListener("change", (m) => { if (m.matches) setMenu(false); });

  lenis.on("scroll", (l: Lenis) => update(l.scroll, l.direction));
  update(window.scrollY, 0);

  // Logo hover (measured on the reference, t from pointer enter):
  //   0 → .14s  both passes erase
  //   .34 → .8s brand (orange) redraws, inner → outer
  //   .68 → 1.1s fg (white) redraws over it, inner → outer
  const [brand, fg] = ["brand", "fg"].map((p) => [...hdr.querySelectorAll<SVGPathElement>(`[data-pass="${p}"] path`)]);
  const len = (_: number, el: SVGPathElement) => el.getTotalLength();
  [...brand, ...fg].forEach((p) => { p.style.strokeDasharray = `${p.getTotalLength()}`; p.style.strokeDashoffset = "0"; });
  let tl: gsap.core.Timeline | null = null;
  hdr.querySelector(".hdr__logo")!.addEventListener("mouseenter", () => {
    if (tl?.isActive()) return; // let a running redraw finish, like the reference
    tl = gsap.timeline({ delay: 0.07 })
      .to([...brand, ...fg], { strokeDashoffset: len, duration: 0.14, ease: "power2.in" })
      .to(brand, { strokeDashoffset: 0, duration: 0.38, ease: "power2.out", stagger: 0.08 }, 0.34)
      .to(fg, { strokeDashoffset: 0, duration: 0.3, ease: "power2.out", stagger: 0.06 }, 0.68);
  });
}
