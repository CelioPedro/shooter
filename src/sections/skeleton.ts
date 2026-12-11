// Placeholder for every section, with the reference's height and theme at 1440x900.
// Each one is swapped for the real component as it gets cloned.
export type SectionSlot = { id: string; label: string; h: number; theme: "dark" | "light" };

export const SLOTS: SectionSlot[] = [
  { id: "hero", label: "1 · Hero 3D", h: 859, theme: "dark" },
  { id: "playground", label: "2 · Slider circular", h: 1012, theme: "dark" },
  { id: "features", label: "3 · Recursos", h: 1494, theme: "dark" },
  { id: "agentic", label: "4 · Esfera / agentic", h: 896, theme: "dark" },
  { id: "shipped", label: "5 · Coverflow", h: 1278, theme: "dark" },
  { id: "sites", label: "6 · Pilha de sites", h: 1387, theme: "light" },
  { id: "testimonials", label: "7 · Depoimentos", h: 549, theme: "light" },
  { id: "pricing", label: "8 · Preços", h: 1217, theme: "light" },
  { id: "newsletter", label: "9 · Newsletter", h: 962, theme: "dark" },
  { id: "faq", label: "10 · FAQ", h: 930, theme: "dark" },
  { id: "cta", label: "11 · CTA final", h: 653, theme: "dark" },
  { id: "footer", label: "Footer", h: 974, theme: "dark" },
];

export const slotHTML = (s: SectionSlot) =>
  `<section id="${s.id}" data-theme="${s.theme}" class="slot" style="height:${s.h}px">
     <span class="slot__label">${s.label}</span>
   </section>`;
