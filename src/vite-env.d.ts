/// <reference types="vite/client" />

declare module "basiclightbox" {
    interface Instance {
        show: (callback?: () => void) => Instance;
        close: (callback?: () => void) => boolean;
        visible: () => boolean;
    }
    export function create(content: string): Instance;
}
