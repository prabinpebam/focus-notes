import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

// Support Help's script (D-443): one small module, dist-site/assets/help.js, built after the renderer
// (vite.site.config.ts) into the same assets folder. No dependencies; the site's own origin only.
export default defineConfig({
  build: {
    outDir: "dist-site/assets",
    emptyOutDir: false,
    target: "es2022",
    lib: { entry: fileURLToPath(new URL("../../packages/ui/src/site-client/help.ts", import.meta.url)), formats: ["es"], fileName: () => "help.js" },
  },
});
