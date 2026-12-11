import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;

/** Smooth scroll (Lenis) driven by GSAP's ticker so ScrollTrigger and Lenis share one clock. */
export function initScroll(): Lenis {
  if (lenis) return lenis;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  lenis = new Lenis({ lerp: reduce ? 1 : 0.1, wheelMultiplier: 1 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  (window as any).lenis = lenis; // lets the capture tool jump to a position
  (window as any).ScrollTrigger = ScrollTrigger; // inspection from the capture tool / devtools
  return lenis;
}

export const getLenis = () => lenis;

/**
 * In-page links (#portfolio, #contato…) glide there with Lenis instead of jumping. Each section carries a small
 * anchor span a little below its top, so headings land clear of the header. Bare "#" placeholders do nothing.
 */
export function initAnchors(l: Lenis) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.addEventListener("click", (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href")!.slice(1);
    e.preventDefault();
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    // next frame: the mobile menu restarts Lenis in its own click handler first
    requestAnimationFrame(() => l.scrollTo(target, { duration: reduce ? 0 : 1.4, easing: (t) => 1 - Math.pow(1 - t, 4) }));
    history.replaceState(null, "", `#${id}`);
  });
}
