import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);

// Curves measured on the reference that GSAP has no name for.
CustomEase.create("std", "0.4,0,0.2,1"); // material standard (testimonial swap)
CustomEase.create("quartInOut", "0.76,0,0.24,1"); // billing pill FLIP
CustomEase.create("sharp", "0.7,0,0.15,1"); // sites stack, feature illustrations (fitted on the reference, rmse 0.003)

const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Heading reveal (measured on the reference):
 *   both bars start covering the line (scaleX 1, origin right)
 *   fg bar   1 → 0 in 0.33s power2.inOut
 *   brand    1 → 0 in 0.44s power2.inOut, 0.1s after fg
 *   next line starts 0.1s after the previous one
 *   trigger: set at 80% so the first visible change lands at ~71% like the reference (ease-in start + Lenis lag eat ~9%)
 */
export function revealHeadings(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>("[data-rh]").forEach((h) => {
    const lines = [...h.querySelectorAll<HTMLElement>(".rh-line")];
    const fg = lines.map((l) => l.querySelector(".rh-bar--fg")!);
    const brand = lines.map((l) => l.querySelector(".rh-bar--brand")!);
    gsap.set([...fg, ...brand], { scaleX: 1, transformOrigin: "100% 50%" });
    if (reduce()) { gsap.set([...fg, ...brand], { scaleX: 0 }); return; }
    const tl = gsap.timeline({ paused: true });
    lines.forEach((_, i) => {
      tl.to(fg[i], { scaleX: 0, duration: 0.44, ease: "power2.inOut" }, i * 0.1)
        .to(brand[i], { scaleX: 0, duration: 0.44, ease: "power2.inOut" }, i * 0.1 + 0.1);
    });
    // data-rh="section": the reference's end CTA keys the reveal on its section top (~75%), not the heading.
    const bySection = h.dataset.rh === "section";
    ScrollTrigger.create({ trigger: bySection ? h.closest("section")! : h, start: bySection ? "top 82%" : "top 80%", once: true, onEnter: () => tl.play() });
  });
}

/** Split an element's text into masked lines (.line-mask > .line). Returns the inner line elements. */
export function splitLines(el: HTMLElement): HTMLElement[] {
  const split = SplitText.create(el, { type: "lines", linesClass: "line", mask: "lines", aria: "auto" });
  split.masks?.forEach((m: Element) => m.classList.add("line-mask"));
  return split.lines as HTMLElement[];
}

/**
 * Paragraph line reveal (measured on the FAQ intro): lines 100% → 0, power3.out 0.6s, stagger 0.08,
 * on the same trigger as the heading above it (top at 74%), 0.03s later.
 */
export function revealLines(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>("[data-lines]").forEach((p) => {
    const lines = splitLines(p);
    if (reduce()) return;
    gsap.set(lines, { yPercent: 100 });
    const trigger = p.closest("section")?.querySelector("[data-rh]") ?? p;
    ScrollTrigger.create({ trigger, start: "top 80%", once: true,
      onEnter: () => gsap.to(lines, { yPercent: 0, duration: 0.6, ease: "power3.out", stagger: 0.08, delay: 0.03 }) });
  });
}
