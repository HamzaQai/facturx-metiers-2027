import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://facturx-metiers-2027.pages.dev",
  output: "static",
  compressHTML: true,
  build: {
    format: "directory",
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
