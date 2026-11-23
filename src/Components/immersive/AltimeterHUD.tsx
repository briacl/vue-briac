import { useEffect, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "framer-motion";
import { Chapter, scrollToId } from "./chapters";

// À VALIDER : altitudes approximatives, uniquement pour l'effet (décollage en altitude → village).
const START_ALT = 2000;
const END_ALT = 1160;

const format = (n: number) => `${Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} m`;

/** Position de chaque chapitre le long de la page (0 → 1), recalculée quand la page change de taille. */
function useChapterRatios(chapters: Chapter[]) {
    const [ratios, setRatios] = useState<number[]>(() => chapters.map((_, i) => i / Math.max(1, chapters.length - 1)));

    useEffect(() => {
        const compute = () => {
            const scrollable = document.documentElement.scrollHeight - window.innerHeight;
            if (scrollable <= 0) return;
            setRatios(
                chapters.map((chapter) => {
                    if (chapter.id === "top") return 0;
                    const el = document.getElementById(chapter.id);
                    if (!el) return 0;
                    const top = el.getBoundingClientRect().top + window.scrollY;
                    return Math.min(1, Math.max(0, top / scrollable));
                }),
            );
        };
        compute();
        const observer = new ResizeObserver(compute);
        observer.observe(document.body);
        window.addEventListener("resize", compute);
        window.addEventListener("load", compute);
        return () => {
            observer.disconnect();
            window.removeEventListener("resize", compute);
            window.removeEventListener("load", compute);
        };
    }, [chapters]);

    return ratios;
}

/** Petite voile de parapente (SVG) qui descend le long de la jauge. */
function Paraglider() {
    return (
        <svg width="34" height="30" viewBox="0 0 34 30" fill="none" aria-hidden="true">
            <path d="M2 11 C 8 1, 26 1, 32 11 C 26 8, 8 8, 2 11 Z" fill="currentColor" />
            <path d="M4 11 L17 24 M10 9 L17 24 M17 8 L17 24 M24 9 L17 24 M30 11 L17 24" stroke="currentColor" strokeWidth="0.8" />
            <circle cx="17" cy="26" r="2.2" fill="currentColor" />
        </svg>
    );
}

/**
 * Idée C — altimètre de vol : l'altitude descend au fil du scroll, comme un vol de parapente.
 * Chaque chapitre de la page est une « balise » sur la jauge, cliquable.
 * `mix-blend-difference` : le HUD reste lisible sur fond clair comme sombre.
 */
export default function AltimeterHUD({ chapters }: { chapters: Chapter[] }) {
    const { scrollYProgress } = useScroll();
    const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.4 });
    const ratios = useChapterRatios(chapters);
    const [progress, setProgress] = useState(0);

    useMotionValueEvent(scrollYProgress, "change", (v) => setProgress(v));

    const altitude = useTransform(smooth, (p) => format(START_ALT - (START_ALT - END_ALT) * p));
    const markerTop = useTransform(smooth, (p) => `${p * 100}%`);

    const phase = progress < 0.02 ? "Décollage" : progress > 0.985 ? "Atterrissage" : "En vol";
    let activeIndex = 0;
    ratios.forEach((r, i) => {
        if (r <= progress + 0.01) activeIndex = i;
    });

    return (
        <>
            {/* Version complète (écrans ≥ md) : jauge verticale avec balises */}
            <aside
                aria-label="Altimètre"
                className="hidden md:flex fixed right-6 top-1/2 -translate-y-1/2 z-[110] flex-col items-end gap-4 text-white mix-blend-difference select-none"
            >
                <div className="text-right">
                    <p className="text-[10px] tracking-[0.35em] uppercase opacity-70">Altitude</p>
                    <motion.p className="text-3xl tabular-nums leading-none mt-1">{altitude}</motion.p>
                    <p className="text-[11px] tracking-[0.25em] uppercase mt-2 opacity-80">{phase}</p>
                </div>

                <div className="relative h-[52vh] w-[170px]">
                    {/* Jauge */}
                    <div className="absolute right-[15px] top-0 bottom-0 w-px bg-white/45" />

                    {/* Balises (chapitres) */}
                    {chapters.map((chapter, i) => (
                        <button
                            key={chapter.id}
                            type="button"
                            onClick={() => scrollToId(chapter.id)}
                            aria-label={chapter.label}
                            className="absolute right-0 flex items-center gap-2 -translate-y-1/2 group outline-none"
                            style={{ top: `${ratios[i] * 100}%` }}
                        >
                            <span
                                className={`text-[11px] tracking-[0.18em] uppercase transition-opacity duration-300 ${
                                    i === activeIndex ? "opacity-100" : "opacity-45 group-hover:opacity-100"
                                }`}
                            >
                                {chapter.label}
                            </span>
                            <span
                                className={`block h-px bg-white transition-all duration-300 ${
                                    i === activeIndex ? "w-5 opacity-100" : "w-3 opacity-60"
                                }`}
                            />
                            <span className="block w-[7px]" />
                        </button>
                    ))}

                    {/* Parapente : suit la progression */}
                    <motion.div style={{ top: markerTop }} className="absolute right-[15px] w-0 h-0">
                        <div className="absolute -translate-x-1/2 -translate-y-[85%]">
                            <Paraglider />
                        </div>
                    </motion.div>
                </div>
            </aside>

            {/* Version compacte (mobile) : seulement l'altitude et la phase de vol */}
            <aside
                aria-label="Altimètre"
                className="md:hidden fixed right-4 bottom-20 z-[110] text-white mix-blend-difference text-right select-none pointer-events-none"
            >
                <motion.p className="text-xl tabular-nums leading-none">{altitude}</motion.p>
                <p className="text-[10px] tracking-[0.25em] uppercase mt-1 opacity-80">{phase}</p>
            </aside>
        </>
    );
}
