import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/skeleton.css";
import { initScroll, initAnchors } from "./lib/scroll";
import { revealHeadings, revealLines } from "./lib/reveal";
import { headerHTML, initHeader } from "./sections/header";
import { SLOTS, slotHTML } from "./sections/skeleton";
import { testimonialsHTML, initTestimonials } from "./sections/testimonials";
import { pricingHTML, initPricing } from "./sections/pricing";
import { faqHTML, initFaq } from "./sections/faq";
import { footerHTML, initFooter } from "./sections/footer";
import { featuresHTML, initFeatures } from "./sections/features";
import { sitesHTML, initSites } from "./sections/sites";
import { newsletterHTML, initNewsletter } from "./sections/newsletter";
import { ctaHTML, initCta } from "./sections/cta";
import { playgroundHTML, initPlayground } from "./sections/playground";
import { shippedHTML, initShipped } from "./sections/shipped";
import { agenticHTML, initAgentic } from "./sections/agentic";
import { heroHTML, initHero } from "./sections/hero";
import "./styles/mobile.css"; // after every section stylesheet

// Sections already cloned replace their skeleton slot; the rest stay as placeholders.
const BUILT: Record<string, { html: string; init: () => void }> = {
  hero: { html: heroHTML, init: initHero },
  playground: { html: playgroundHTML, init: initPlayground },
  features: { html: featuresHTML, init: initFeatures },
  agentic: { html: agenticHTML, init: initAgentic },
  shipped: { html: shippedHTML, init: initShipped },
  sites: { html: sitesHTML, init: initSites },
  newsletter: { html: newsletterHTML, init: initNewsletter },
  cta: { html: ctaHTML, init: initCta },
  testimonials: { html: testimonialsHTML, init: initTestimonials },
  pricing: { html: pricingHTML, init: initPricing },
  faq: { html: faqHTML, init: initFaq },
};

const app = document.querySelector<HTMLElement>("#app")!;
app.innerHTML = `${headerHTML}<main>${SLOTS.filter((s) => s.id !== "footer")
  .map((s) => BUILT[s.id]?.html ?? slotHTML(s)).join("")}</main>${footerHTML}`;

const start = () => {
  const lenis = initScroll();
  initHeader(lenis);
  initAnchors(lenis);
  Object.values(BUILT).forEach((b) => b.init());
  initFooter();
  revealHeadings();
  revealLines();
};
// Split lines only after the font is in, otherwise line breaks are measured on the fallback font.
document.fonts.ready.then(start);
