import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { roll, rollBtn } from "../lib/ui";
import { SITE } from "../lib/site";
import "./footer.css";

const COLS: [string, [string, string][]][] = [
  ["Serviços", [["Casamentos", "#servicos"], ["Ensaios e retratos", "#servicos"], ["Retrato corporativo", "#servicos"], ["Produtos e marcas", "#servicos"], ["Gastronomia", "#servicos"], ["Edição de fotos", "#edicao"]]],
  ["Portfólio", [["Trabalhos recentes", "#portfolio"], ["Histórias", "#sites"], ["Depoimentos", "#testimonials"]]],
  ["Estúdio", [["Processo", "#processo"], ["Investimento", "#investimento"], ["Presets", "#presets"], ["Dúvidas", "#faq"], ["Contato", "#contato"]]],
];
const link = (label: string, href = "#") => `<a class="flink roll" href="${href}">${roll(label)}</a>`;

// Own mark, same three-path build as the header logo, scaled up.
const MARK = ["M13 9a4 4 0 1 1 0 8a4 4 0 1 1 0-8", "M13 1.5v7M13 17.5v7M1.5 13h7M17.5 13h7", "M13 2a11 11 0 1 1 0 22a11 11 0 1 1 0-22"];
const bigMark = (pass: string) =>
  `<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2.2" data-pass="${pass}" aria-hidden="true">${MARK.map((d) => `<path d="${d}"/>`).join("")}</svg>`;

export const footerHTML = `
<footer id="footer" class="foot" data-theme="dark">
  <div class="foot__card" data-theme="light">
    <div class="foot__bar">
      <div class="foot__ticker"><span class="ping"></span><span>Última entrega:</span>${rollBtn("Ana & Léo", { cls: "foot__chip", href: "#portfolio" })}<span class="muted">·</span><span>há 2 dias</span></div>
      <div class="foot__ask">Respondo em até 24 h · ${SITE.city}
        <span class="foot__clock" data-clock>--:--</span>
      </div>
    </div>
    <div class="foot__divider" role="separator"></div>
    <div class="foot__main">
      <div class="foot__news">
        <div class="foot__logo">${bigMark("x").replace('stroke-width="2.2"', 'stroke-width="3"')}</div>
        <p class="foot__drop"><b>Uma dica de edição por mês</b><span class="ping"></span><span class="muted">2.300 leitores</span></p>
        <form class="foot__form" onsubmit="return false">
          <input type="email" placeholder="voce@email.com" aria-label="E-mail" required />
          <label><input type="checkbox" required /> Concordo com a <a href="#">política de privacidade</a></label>
          ${rollBtn("Assinar", { cls: "btn btn--brand btn--sm", tag: "submit" })}
        </form>
        <div class="foot__social">${[["IG", "Instagram"], ["TT", "TikTok"], ["YT", "YouTube"], ["PT", "Pinterest"]].map(([s, n]) => `<a href="#" aria-label="${n}">${s}</a>`).join("")}${link("Contato", "#contato")}</div>
        <div class="foot__mark">${bigMark("brand")}${bigMark("fg")}</div>
      </div>
      ${COLS.map(([h, items]) => `<nav class="foot__col" aria-label="${h}"><button type="button" class="foot__col-h muted" aria-expanded="false">${h}<i aria-hidden="true"></i></button><div class="foot__col-links">${items.map(([l, h]) => link(l, h)).join("")}</div></nav>`).join("")}
    </div>
    <div class="foot__divider" role="separator"></div>
    <div class="foot__bottom">
      <div class="foot__legal"><span>© 2026 Âmbar Fotografia</span><span class="foot__sep">·</span><span>Fotos de demonstração: Unsplash</span>${link("Créditos das fotos", "/img/CREDITOS.md")}</div>
      <div class="foot__links">${["Privacidade", "Termos", "Contrato padrão"].map((l) => link(l)).join("")}</div>
    </div>
  </div>
</footer>`;

/*
 * Measured:
 *  divider  scaleX 0 → 1 from the left, 0.8s cubic-bezier(.25,1,.5,1), when its top reaches 82% of the viewport
 *  big mark dark pass draws inner → outer (0.25s each, stagger 0.05), light pass 0.12s later, on view
 */
export function initFooter() {
  // Below 1024px the link columns collapse into an accordion (heading + plus), like the reference.
  const narrow = matchMedia("(max-width: 1023px)");
  document.querySelectorAll<HTMLButtonElement>(".foot__col-h").forEach((btn) => {
    const links = btn.nextElementSibling as HTMLElement;
    btn.addEventListener("click", () => {
      if (!narrow.matches) return;
      const open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      gsap.to(links, { height: open ? "auto" : 0, duration: 0.5, ease: "power3.out", overwrite: true });
    });
    const sync = () => { const open = !narrow.matches || btn.getAttribute("aria-expanded") === "true"; gsap.set(links, { height: open ? "auto" : 0 }); };
    narrow.addEventListener("change", sync); sync();
  });
  const root = document.querySelector<HTMLElement>("#footer")!;
  root.querySelectorAll<HTMLElement>(".foot__divider").forEach((divider) => {
    gsap.set(divider, { scaleX: 0, transformOrigin: "0% 50%" });
    ScrollTrigger.create({ trigger: divider, start: "top 85%", once: true,
      onEnter: () => gsap.to(divider, { scaleX: 1, duration: 0.8, ease: "quart.out" }) });
  });

  const mark = root.querySelector<HTMLElement>(".foot__mark")!;
  const [dark, light] = ["brand", "fg"].map((p) => [...mark.querySelectorAll<SVGPathElement>(`[data-pass="${p}"] path`)]);
  [...dark, ...light].forEach((p) => { const l = p.getTotalLength(); gsap.set(p, { strokeDasharray: l, strokeDashoffset: l }); });
  ScrollTrigger.create({ trigger: mark, start: "top 95%", once: true, onEnter: () => {
    gsap.timeline()
      .to(dark, { strokeDashoffset: 0, duration: 0.25, ease: "power2.out", stagger: 0.05 }, 0)
      .to(light, { strokeDashoffset: 0, duration: 0.25, ease: "power2.out", stagger: 0.05 }, 0.12);
  } });

  // Studio clock (Curitiba time).
  const clock = root.querySelector<HTMLElement>("[data-clock]")!;
  const tick = () => { clock.textContent = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }).format(new Date()); };
  tick(); setInterval(tick, 15_000);
}
