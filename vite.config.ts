import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    },
    // Le backup autonome de l'ancienne page d'accueil a son propre projet
    server: { watch: { ignored: ["**/backup-accueil-original/**"] } },
});
