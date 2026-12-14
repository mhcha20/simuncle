import { jsxLocPlugin } from "@builder.io/vite-plugin-jsx-loc";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vite";

const plugins = [react(), tailwindcss(), jsxLocPlugin()];

export default defineConfig({
  plugins,
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets"),
    },
  },
  envDir: path.resolve(import.meta.dirname),
  root: path.resolve(import.meta.dirname, "client"),
  publicDir: path.resolve(import.meta.dirname, "client", "public"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Split countryNames into its own chunk (the zh dictionary loads separately, see lib/zhConvert.ts)
          if (id.includes('client/src/lib/countryNames')) {
            return 'country-data';
          }
          // Split heavy vendor libs
          if (id.includes('node_modules/framer-motion')) {
            return 'vendor-motion';
          }
          // React itself must sit with react-dom. Left alone it landed in the framer-motion
          // chunk, so every page had to download framer-motion before it could start.
          if (/node_modules\/(\.pnpm\/[^/]+\/node_modules\/)?(react|react-dom|scheduler)\//.test(id)) {
            return 'vendor-react';
          }
          // @radix-ui is no longer forced into one chunk: the start-up only needs dialog,
          // dropdown and tooltip, and each page now loads the widgets it uses.
        },
      },
    },
  },
  server: {
    host: true,
    allowedHosts: ["localhost", "127.0.0.1"],
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
  },
});
