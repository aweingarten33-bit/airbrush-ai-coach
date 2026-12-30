import path from "node:path";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// A stand-alone copy of the site that needs no server: bunx vite build --config preview/vite.config.ts
// Forms are never sent. Questions, listening and live voices go through the viewer's own Claude (preview/claude.ts).
const root = path.resolve(import.meta.dirname, "..");
const stubs = path.join(root, "preview/stubs.ts");

export default defineConfig({
  root: path.join(root, "preview"),
  base: "./",
  define: { "import.meta.env.VITE_PREVIEW": JSON.stringify("1") },
  publicDir: path.join(root, "public"),
  resolve: {
    alias: [
      { find: /^@\/lib\/.*\.functions$/, replacement: stubs },
      // Inside Claude these three use Claude's own microphone, voice and file saving.
      ...["hear", "say", "save-file"].map((name) => ({
        find: `@/lib/${name}`,
        replacement: path.join(root, `preview/${name}.ts`),
      })),
      { find: "@tanstack/react-start", replacement: stubs },
      { find: /^\.\/routes\/api\/watch$/, replacement: path.join(root, "preview/watch.ts") },
      { find: /^\.\/routes\/api\/check$/, replacement: path.join(root, "preview/check.ts") },
      { find: "@", replacement: path.join(root, "src") },
    ],
  },
  plugins: [tailwindcss(), react()],
  build: { outDir: path.join(root, "preview/dist"), emptyOutDir: true },
});
