/// <reference types="vite/client" />

interface ImportMetaEnv {
    /** URL du Worker Cloudflare qui envoie les mails du formulaire de contact. */
    readonly VITE_CONTACT_ENDPOINT?: string;
    /** `true` quand le Worker gère lui-même l'échappement, l'objet et l'origine. */
    readonly VITE_CONTACT_WORKER_V2?: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}

declare module "basiclightbox" {
    interface Instance {
        show: (callback?: () => void) => Instance;
        close: (callback?: () => void) => boolean;
        visible: () => boolean;
    }
    export function create(content: string): Instance;
}
