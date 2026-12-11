import { defineConfig } from "vite";
import { readdirSync } from "node:fs";
import { resolve } from "node:path";

// Every s/*.html is an isolated capture page for one section.
const sectionPages = Object.fromEntries(
  readdirSync(resolve(__dirname, "s"))
    .filter((f) => f.endsWith(".html"))
    .map((f) => [`s-${f.replace(".html", "")}`, resolve(__dirname, "s", f)]),
);

export default defineConfig({
  build: { rollupOptions: { input: { main: resolve(__dirname, "index.html"), ...sectionPages } } },
});
