import { paraglideVitePlugin } from "@inlang/paraglide-js";
import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { paraglideOptions } from "./paraglide.config.ts";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    devtools(),
    // i18n: pt (base, sem prefixo) e en (/en/...). Gera src/paraglide/* a partir de messages/*.json.
    paraglideVitePlugin(paraglideOptions),
    tailwindcss(),
   tanstackStart({
      prerender: { enabled: true, crawlLinks: true },
      pages: [{ path: "/" }, { path: "/en" }],
    }),
    viteReact(),
  ],
});
