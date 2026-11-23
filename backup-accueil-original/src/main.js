import { createApp } from "vue";

// styles
import "@/assets/styles/index.scss";

import Index from "@/views/IndexPage.vue";

// Backup : pas de routeur, la page d'accueil d'origine est montée directement.
createApp(Index).mount("#app");
