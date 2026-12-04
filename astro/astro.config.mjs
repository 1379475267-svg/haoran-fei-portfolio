import { defineConfig } from "astro/config";
import react from "@astrojs/react";
// The homepage renders the existing React site from ../src unchanged, so the look stays identical.
// Media is served from the existing ../public folder.
export default defineConfig({
  site: "https://fhrzz.me",
  publicDir: "../public",
  trailingSlash: "ignore",
  build: { format: "directory" },
  integrations: [react()],
  vite: {
    server: { fs: { allow: [".."] } },
    // ../src resolves packages from the repo root; force a single React copy.
    resolve: { dedupe: ["react", "react-dom"] },
    ssr: { noExternal: ["lucide-react", "lenis"] },
  },
});
