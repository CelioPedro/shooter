// Small HTML helpers for the shared primitives in base.css.

/** Roll label: the text twice, stacked, so hover can slide to the second copy. */
export const roll = (label: string) =>
  `<span class="roll__face"><span>${label}</span><span aria-hidden="true">${label}</span></span>`;

/** Button/link with the roll hover. */
export const rollBtn = (label: string, { href = "#", cls = "btn btn--brand", tag = "a" } = {}) =>
  tag === "a"
    ? `<a class="roll ${cls}" href="${href}">${roll(label)}</a>`
    : `<button class="roll ${cls}" type="${tag === "submit" ? "submit" : "button"}">${roll(label)}</button>`;

/** Heading split into reveal lines (one string per line). */
export const rhHeading = (lines: string[], cls = "h2", tag = "h2") =>
  `<${tag} class="${cls}" aria-label="${lines.join(" ")}">${lines
    .map((l) => `<span class="rh-line" aria-hidden="true"><span class="rh-text">${l}</span><span class="rh-bar rh-bar--brand"></span><span class="rh-bar rh-bar--fg"></span></span>`)
    .join("<br>")}</${tag}>`;
