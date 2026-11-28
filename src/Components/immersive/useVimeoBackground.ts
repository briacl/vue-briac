import { useEffect, useRef, useState } from "react";

/**
 * Vidéo Vimeo en fond (mode « background » : muette, en boucle, sans contrôles).
 * `ready` ne passe à vrai que lorsque Vimeo signale que la lecture a réellement démarré :
 * tant que ce n'est pas le cas (chargement, blocage), on garde l'image de repli visible.
 * Plusieurs iframes peuvent coexister : on ne réagit qu'aux messages de la sienne.
 */
export function useVimeoBackground() {
    const iframeRef = useRef<HTMLIFrameElement>(null);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        const onMessage = (event: MessageEvent) => {
            if (event.origin !== "https://player.vimeo.com") return;
            if (event.source !== iframeRef.current?.contentWindow) return;
            let data: unknown = event.data;
            if (typeof data === "string") {
                try {
                    data = JSON.parse(data);
                } catch {
                    return;
                }
            }
            const name = (data as { event?: string } | null)?.event;
            if (name === "play" || name === "playProgress" || name === "timeupdate") setReady(true);
        };
        window.addEventListener("message", onMessage);
        return () => window.removeEventListener("message", onMessage);
    }, []);

    /** À brancher sur le `onLoad` de l'iframe : demande à Vimeo d'émettre les événements de lecture. */
    const subscribe = () => {
        const target = iframeRef.current?.contentWindow;
        if (!target) return;
        for (const value of ["play", "playProgress"]) {
            target.postMessage(JSON.stringify({ method: "addEventListener", value }), "https://player.vimeo.com");
        }
    };

    return { iframeRef, ready, subscribe };
}
