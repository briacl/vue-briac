/*!
=========================================================
© Briac & friends
=========================================================
This website use:
- Vite, Vue3, TailwindCss 4
- And many others
*/
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import path from "path";
import { fileURLToPath } from "url";

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      "@": path.resolve(dirname, "./src"),
      "~": path.resolve(dirname, "./node_modules"),
      "§": path.resolve(dirname, "./"),
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(dirname, "index.html"),
      },
    },
  },
});
