import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://barometre-facturx.com",
  output: "static",
  compressHTML: true,
  build: {
    format: "directory",
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
