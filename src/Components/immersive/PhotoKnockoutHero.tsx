import { useEffect, useRef } from "react";
import { motion, MotionValue, useMotionValue, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useRamp } from "./useRamp";

import armancette from "@/assets/img/briac-103.jpg";
import montBlanc from "@/assets/img/briac-106.jpg";
import vallee from "@/assets/img/briac-104.jpg";
import reseauBaie from "@/assets/illustrations/Category-6A-Cable-Hero.webp";

interface Beat {
    /** Titre ; `\n` = retour à la ligne. */
    title: string;
    sub: string;
    /** Image visible à travers les lettres pendant la révélation. */
    image: string;
    /** `object-position` de l'image (recadrage). */
    position?: string;
}

const BEATS: Beat[] = [
    { title: "Briac Le Meillat", sub: "Étudiant en réseaux & télécoms · IUT de Béthune", image: armancette, position: "50% 40%" },
    { title: "Réseaux & télécoms.", sub: "Eiffage · Multivrac", image: reseauBaie, position: "50% 50%" },
    { title: "Montagne.", sub: "Parapente · alpinisme · trail · ski", image: montBlanc, position: "60% 40%" },
    { title: "Les Contamines,\n4 mois par an.", sub: "Faites défiler pour découvrir mon parcours", image: vallee, position: "50% 55%" },
];

const COUNT = BEATS.length;
const W = 1 / COUNT; // largeur de la fenêtre de scroll d'un titre
/** Position (0 → 1 sur toute la scène) d'une fraction `f` (0 → 1) de la fenêtre du titre `i`. */
const at = (i: number, f: number) => i * W + f * W;

const GRADIENT_TEXT = "bg-gradient-to-br from-brand-start-soft to-brand-end-soft bg-clip-text text-transparent";
const HEADLINE = "text-5xl sm:text-7xl lg:text-8xl font-normal tracking-tighter leading-[0.95] text-center";
const SUB = "mt-6 text-xs sm:text-sm tracking-[0.3em] uppercase text-center";
const LAYER = "absolute inset-0 flex flex-col items-center justify-center px-6 pointer-events-none";

function Lines({ text }: { text: string }) {
    return (
        <>
            {text.split("\n").map((line, i, all) => (
                <span key={i}>
                    {line}
                    {i < all.length - 1 && <br />}
                </span>
            ))}
        </>
    );
}

/* Séquence d'un titre (fenêtre [s, e]) :
 *   0 → 0,40  révélation : titre géant qui se réduit, image visible à travers les lettres
 *   0,40 → 0,55  bascule : l'image s'éteint, le texte prend le dégradé (même taille, même place)
 *   0,55 → 0,85  tenue ; 0,85 → 1  sortie (flou), retour au noir
 * Le premier titre est déjà là au départ ; le dernier reste jusqu'à la fin de la scène.
 * Les plages doivent rester dans [0, 1] et passent par `useRamp` (forme fonction). */

/** Image du titre : visible seulement à travers les lettres du rideau, léger zoom au scroll. */
function BeatPhoto({ progress, index }: { progress: MotionValue<number>; index: number }) {
    const s = at(index, 0);
    const opacity = useRamp(
        progress,
        index === 0 ? [at(index, 0.55), at(index, 0.6)] : [s - 0.02, s + 0.005, at(index, 0.55), at(index, 0.6)],
        index === 0 ? [1, 0] : [0, 1, 1, 0],
    );
    const zoom = useRamp(progress, [s, at(index, 0.6)], [1, 1.25]);
    const beat = BEATS[index];
    return (
        <motion.img
            src={beat.image}
            alt=""
            aria-hidden="true"
            style={{ opacity, scale: zoom, objectPosition: beat.position }}
            className="absolute inset-0 w-full h-full object-cover"
        />
    );
}

/** Texte blanc du rideau (en `multiply` sur les images) : c'est lui qui « découpe » la fenêtre. */
function BeatMask({
    progress,
    index,
    startScale,
}: {
    progress: MotionValue<number>;
    index: number;
    startScale: MotionValue<number>;
}) {
    const s = at(index, 0);
    const opacity = useRamp(
        progress,
        index === 0 ? [at(index, 0.4), at(index, 0.55)] : [s - 0.01, s + 0.02, at(index, 0.4), at(index, 0.55)],
        index === 0 ? [1, 0] : [0, 1, 1, 0],
    );
    const scale = useTransform(() => {
        // Lecture directe des deux valeurs : suivies automatiquement par framer-motion
        const p: number = progress.get();
        const start: number = startScale.get();
        const k = Math.min(1, Math.max(0, (p - s) / (at(index, 0.4) - s)));
        const eased = 1 - Math.pow(1 - k, 3);
        return start - (start - 1) * eased;
    });
    const beat = BEATS[index];
    return (
        <motion.div style={{ opacity }} className={LAYER}>
            <motion.h2
                style={{ scale, WebkitTextStroke: "0.012em white" }}
                className={`${HEADLINE} text-white`}
            >
                <Lines text={beat.title} />
            </motion.h2>
            {/* Même structure que le calque dégradé pour que le titre soit exactement au même endroit */}
            <p aria-hidden="true" className={`${SUB} invisible`}>
                {beat.sub}
            </p>
        </motion.div>
    );
}

/** Titre en dégradé, qui prend le relais à l'échelle finale. */
function BeatGradient({ progress, index }: { progress: MotionValue<number>; index: number }) {
    const last = index === COUNT - 1;
    const opacity = useRamp(
        progress,
        last ? [at(index, 0.4), at(index, 0.55)] : [at(index, 0.4), at(index, 0.55), at(index, 0.85), at(index, 1)],
        last ? [0, 1] : [0, 1, 1, 0],
    );
    const exitBlur = useRamp(progress, [at(index, 0.85), at(index, 1)], last ? [0, 0] : [0, 12]);
    const exitY = useRamp(progress, [at(index, 0.85), at(index, 1)], last ? [0, 0] : [0, -24]);
    const filter = useTransform(exitBlur, (v) => `blur(${v}px)`);
    const beat = BEATS[index];
    return (
        <motion.div style={{ opacity, filter, y: exitY }} className={LAYER}>
            <h2 className={HEADLINE}>
                <span className={GRADIENT_TEXT}>
                    <Lines text={beat.title} />
                </span>
            </h2>
            <p className={`${SUB} text-white/80`}>{beat.sub}</p>
        </motion.div>
    );
}

/**
 * Démo D — hero « image dans les lettres ».
 * Chaque titre apparaît géant, rempli par une image (visible seulement à travers les lettres),
 * se réduit à sa taille finale puis prend le dégradé ; le scroll enchaîne sur le titre suivant.
 */
export default function PhotoKnockoutHero() {
    const reduced = useReducedMotion();
    const ref = useRef<HTMLElement>(null);
    const startScale = useMotionValue(2.6);
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
    const hintOpacity = useRamp(scrollYProgress, [0, 0.04], [1, 0]);

    useEffect(() => {
        const update = () => startScale.set(window.innerWidth < 640 ? 1.9 : 2.6);
        update();
        window.addEventListener("resize", update);
        return () => window.removeEventListener("resize", update);
    }, [startScale]);

    if (reduced) {
        return (
            <section className="relative w-full min-h-[100svh] bg-black overflow-hidden flex items-center justify-center px-6">
                <img src={BEATS[0].image} alt="" className="absolute inset-0 w-full h-full object-cover opacity-40" />
                <div className="relative z-10 text-center">
                    <h2 className={HEADLINE}>
                        <span className={GRADIENT_TEXT}>Briac Le Meillat</span>
                    </h2>
                    <p className={`${SUB} text-white/80`}>Réseaux &amp; télécoms · Montagne · Les Contamines</p>
                </div>
            </section>
        );
    }

    return (
        <section id="hero-d" ref={ref} className="relative w-full h-[500svh]">
            <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-black isolate">
                {/* 1. Images (une par titre) */}
                {BEATS.map((_, i) => (
                    <BeatPhoto key={i} progress={scrollYProgress} index={i} />
                ))}

                {/* 2. Rideau : fond noir + texte blanc, fondu en « multiply » sur les images */}
                <div className="absolute inset-0 mix-blend-multiply">
                    <div className="absolute inset-0 bg-black" />
                    {BEATS.map((_, i) => (
                        <BeatMask key={i} progress={scrollYProgress} index={i} startScale={startScale} />
                    ))}
                </div>

                {/* 3. Titres en dégradé */}
                {BEATS.map((_, i) => (
                    <BeatGradient key={i} progress={scrollYProgress} index={i} />
                ))}

                {/* Invitation à défiler */}
                <motion.div
                    style={{ opacity: hintOpacity }}
                    className="absolute bottom-24 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/80 pointer-events-none"
                >
                    <span className="text-[11px] tracking-[0.3em] uppercase">Faites défiler</span>
                    <motion.span animate={{ y: [0, 8, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}>
                        <ChevronDown size={22} />
                    </motion.span>
                </motion.div>
            </div>
        </section>
    );
}
