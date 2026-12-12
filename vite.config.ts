import { defineConfig } from "vite";
import { resolve } from "node:path";

// BASE_PATH is set by the GitHub Pages workflow ("/shooter/"); locally the site lives at "/".
// The s/*.html capture pages are still served by the dev server, but are not part of the published build.
export default defineConfig({
  base: process.env.BASE_PATH ?? "/",
  build: {
    rollupOptions: {
      input: { main: resolve(__dirname, "index.html"), creditos: resolve(__dirname, "creditos.html") },
    },
  },
});
