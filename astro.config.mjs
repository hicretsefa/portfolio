import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://hicret.vercel.app",
  devToolbar: { enabled: false },
  build: { inlineStylesheets: "always" },
});
