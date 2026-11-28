import { useEffect } from "react";

/**
 * Demande aux moteurs de recherche de ne pas indexer la page (archive, démos non liées au site).
 * La balise est retirée quand on quitte la page.
 */
export function useNoIndex() {
    useEffect(() => {
        const meta = document.createElement("meta");
        meta.name = "robots";
        meta.content = "noindex";
        document.head.appendChild(meta);
        return () => {
            meta.remove();
        };
    }, []);
}
