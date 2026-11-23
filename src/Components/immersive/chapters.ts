import { useEffect, useState } from "react";

/** Un « chapitre » = une section de la page repérée par son id. L'ordre doit suivre celui de la page. */
export interface Chapter {
    id: string;
    label: string;
}

export const BASE_CHAPTERS: Chapter[] = [
    { id: "top", label: "Accueil" },
    { id: "profil", label: "Profil" },
    { id: "eiffage", label: "Eiffage" },
    { id: "multivrac", label: "Multivrac" },
    { id: "contamines", label: "Contamines" },
    { id: "siv", label: "Parapente" },
    { id: "projets", label: "Projets" },
    { id: "technologies", label: "Technologies" },
    { id: "certifications", label: "Certifications" },
];

/** Liens de la navbar sur les pages de démo : de vraies ancres, aucun bouton mort. */
export const DEMO_NAV_LINKS = [
    { label: "Profil", href: "#profil" },
    { label: "Eiffage", href: "#eiffage" },
    { label: "Multivrac", href: "#multivrac" },
    { label: "Contamines", href: "#contamines" },
    { label: "Parapente", href: "#siv" },
    { label: "Projets", href: "#projets" },
];

export function scrollToId(id: string) {
    if (id === "top") {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

/** Id du chapitre en cours de lecture (dernière section dont le haut a passé 45 % de l'écran). */
export function useActiveChapter(chapters: Chapter[]): string {
    const [active, setActive] = useState(chapters[0]?.id ?? "top");

    useEffect(() => {
        let frame = 0;
        const compute = () => {
            frame = 0;
            let current = chapters[0]?.id ?? "top";
            for (const chapter of chapters) {
                const el = document.getElementById(chapter.id);
                if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.45) current = chapter.id;
            }
            setActive(current);
        };
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(compute);
        };
        compute();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        return () => {
            if (frame) cancelAnimationFrame(frame);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
        };
    }, [chapters]);

    return active;
}
