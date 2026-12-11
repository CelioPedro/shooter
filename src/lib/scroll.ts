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
