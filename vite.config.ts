import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { writeFileSync } from "node:fs";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),

    {
      name: "generate-service-worker-assets",

      apply: "build",

      generateBundle(_, bundle) {
        const assets = [
          "offline.html",
          ...Object.keys(bundle).filter((file) =>
            /\.(js|css|svg|png|jpg|jpeg|webp|ico|woff2?)$/i.test(file),
          ),
        ];

        writeFileSync(
          "dist/precache-manifest.json",
          JSON.stringify(assets, null, 2),
        );
      },
    },
  ],

  base: "/AI-Expenses-Tracker/",
});
