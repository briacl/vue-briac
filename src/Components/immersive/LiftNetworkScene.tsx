import { useEffect, useRef, useState } from "react";
import {
    AnimatePresence,
    motion,
    useMotionValueEvent,
    useReducedMotion,
    useScroll,
    useTransform,
} from "framer-motion";
import photo from "@/assets/img/briac-104.jpg";
import { useRamp } from "./useRamp";

/** La photo (vallée des Contamines) mesure 1400 × 930. Les calques sont posés dans une boîte de même ratio. */
const PHOTO_RATIO = 1400 / 930;

// Ligne de remontée, en % de la photo : du village (gare aval) au sommet de gauche.
const START = { x: 55, y: 62 };
const END = { x: 12, y: 25 };
const pointAt = (t: number) => ({ x: START.x + (END.x - START.x) * t, y: START.y + (END.y - START.y) * t });

// Tout vient de mon parcours (formation, Eiffage, Multivrac) : la remontée n'est qu'une métaphore.
const STEPS = [
    {
        kicker: "Gare aval",
        title: "Le réseau tertiaire",
        text: "Active Directory, réseaux Microsoft, VoIP Cisco et SIP Asterisk : les services de tous les jours.",
    },
    {
        kicker: "Pylône 1",
        title: "Segmentation L2",
        text: "Mise en œuvre et contrôle de VLAN chez Eiffage Énergies.",
    },
    {
        kicker: "Pylône 2",
        title: "Routage intra-site",
        text: "Déploiement du routage du nouveau siège, de la baie jusqu'aux étages.",
    },
    {
        kicker: "Pylône 3",
        title: "Le Wi-Fi d'entreprise",
        text: "Réseaux WLAN WPA2-Entreprise : couvrir, sécuriser, contrôler.",
    },
    {
        kicker: "Sommet",
        title: "La supervision",
        text: "Réseau d'automates, de supervision et tertiaire : observé au quotidien chez Multivrac.",
    },
];

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

function useViewport() {
    const ref = useRef({ w: 1440, h: 900 });
    useEffect(() => {
        const update = () => {
            ref.current = { w: window.innerWidth, h: window.innerHeight };
        };
        update();
        window.addEventListener("resize", update);
        return () => window.removeEventListener("resize", update);
    }, []);
    return ref;
}

/**
 * Idée B — « Une remontée est un réseau ».
 * Scène épinglée : une ligne de remontée se trace sur la photo, une cabine la parcourt,
 * chaque pylône révèle une brique de mon parcours réseau.
 */
export default function LiftNetworkScene() {
    const reduced = useReducedMotion();
    const ref = useRef<HTMLElement>(null);
    const viewport = useViewport();
    const [active, setActive] = useState(0);
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

    // 0 → 1 le long de la ligne, avec un temps mort au début et à la fin
    const lineT = useRamp(scrollYProgress, [0.08, 0.92], [0, 1]);
    const zoom = useRamp(scrollYProgress, [0, 1], [1, 1.12]);
    const titleOpacity = useRamp(scrollYProgress, [0, 0.04, 0.9, 0.97], [0, 1, 1, 0]);
    const hintOpacity = useRamp(scrollYProgress, [0, 0.06], [1, 0]);

    const cabinLeft = useTransform(lineT, (t) => `${pointAt(t).x}%`);
    const cabinTop = useTransform(lineT, (t) => `${pointAt(t).y}%`);
    // Extrémité du tracé : la ligne « pousse » de la gare aval vers la cabine
    const drawX = useTransform(lineT, (t) => pointAt(t).x);
    const drawY = useTransform(lineT, (t) => pointAt(t).y);

    // Sur écran étroit, la boîte (plus large que l'écran) se décale pour garder la cabine à l'image
    const pan = useTransform(lineT, (t) => {
        const { w, h } = viewport.current;
        const boxW = Math.max(w, h * PHOTO_RATIO);
        const maxShift = (boxW - w) / 2;
        return clamp(((50 - pointAt(t).x) / 100) * boxW, -maxShift, maxShift);
    });

    useMotionValueEvent(lineT, "change", (t) => {
        const index = clamp(Math.floor((t + 0.03) * (STEPS.length - 1)), 0, STEPS.length - 1);
        setActive((prev) => (prev === index ? prev : index));
    });

    if (reduced) {
        // Version statique : la photo avec la ligne tracée et les cinq étapes en liste.
        return (
            <section id="remontee" className="w-full bg-zinc-950 text-white py-24 px-6">
                <div className="mx-auto max-w-5xl">
                    <h2 className="text-4xl md:text-6xl tracking-tighter text-center">Une remontée est un réseau.</h2>
                    <img src={photo} alt="Vallée des Contamines" className="mt-12 w-full rounded-[2rem]" />
                    <ol className="mt-12 grid gap-8 md:grid-cols-5">
                        {STEPS.map((step, i) => (
                            <li key={step.title}>
                                <p className="text-xs tracking-[0.2em] uppercase text-white/60">
                                    {i + 1} · {step.kicker}
                                </p>
                                <h3 className="mt-2 text-xl">{step.title}</h3>
                                <p className="mt-2 text-sm text-white/70">{step.text}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>
        );
    }

    return (
        <section id="remontee" ref={ref} className="relative w-full h-[500svh]">
            <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-black">
                {/* Photo + calques, dans une boîte au ratio de la photo qui couvre l'écran */}
                <div className="absolute inset-0 flex items-center justify-center">
                    {/* transform géré par framer-motion (x, scale) : le centrage se fait donc en flex */}
                    <motion.div style={{ x: pan, scale: zoom }} className="shrink-0">
                    <div
                        className="relative"
                        style={{ width: `max(100vw, calc(100svh * ${PHOTO_RATIO}))`, aspectRatio: `${PHOTO_RATIO}` }}
                    >
                        <img src={photo} alt="Vallée des Contamines" className="absolute inset-0 w-full h-full object-cover" />

                        {/* Ligne de remontée : fantôme + tracé animé */}
                        <svg
                            className="absolute inset-0 w-full h-full overflow-visible"
                            viewBox="0 0 100 100"
                            preserveAspectRatio="none"
                            style={{ filter: "drop-shadow(0 0 6px rgba(0,140,255,0.9))" }}
                        >
                            <line
                                x1={START.x}
                                y1={START.y}
                                x2={END.x}
                                y2={END.y}
                                stroke="rgba(255,255,255,0.25)"
                                strokeWidth={2}
                                vectorEffect="non-scaling-stroke"
                            />
                            <motion.line
                                x1={START.x}
                                y1={START.y}
                                x2={drawX}
                                y2={drawY}
                                stroke="#4db2ff"
                                strokeWidth={3}
                                strokeLinecap="round"
                                vectorEffect="non-scaling-stroke"
                            />
                        </svg>

                        {/* Pylônes */}
                        {STEPS.map((step, i) => {
                            const { x, y } = pointAt(i / (STEPS.length - 1));
                            const lit = i <= active;
                            return (
                                <div
                                    key={step.title}
                                    className="absolute -translate-x-1/2 -translate-y-1/2"
                                    style={{ left: `${x}%`, top: `${y}%` }}
                                >
                                    <motion.div
                                        animate={{ scale: lit ? 1 : 0.7, opacity: lit ? 1 : 0.5 }}
                                        transition={{ duration: 0.5 }}
                                        className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] border ${
                                            lit
                                                ? "bg-white text-zinc-900 border-white shadow-[0_0_24px_rgba(77,178,255,0.95)]"
                                                : "bg-black/50 text-white border-white/50"
                                        }`}
                                    >
                                        {i + 1}
                                    </motion.div>
                                </div>
                            );
                        })}

                        {/* Cabine */}
                        <motion.div
                            style={{ left: cabinLeft, top: cabinTop }}
                            className="absolute -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-gradient-to-br from-[#0075FF] to-[#f336f0] ring-4 ring-white/80 shadow-[0_0_28px_rgba(243,54,240,0.9)]"
                        />
                    </div>
                    </motion.div>
                </div>

                {/* Lisibilité */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/45 pointer-events-none" />

                {/* Titre */}
                <motion.div
                    style={{ opacity: titleOpacity }}
                    className="absolute top-28 left-0 right-0 px-6 text-center pointer-events-none"
                >
                    <h2 className="text-3xl sm:text-5xl lg:text-6xl tracking-tighter text-white drop-shadow-[0_4px_30px_rgba(0,0,0,0.6)]">
                        Une remontée est un <span className="bg-gradient-to-br from-[#6db3ff] to-[#f36bf0] bg-clip-text text-transparent">réseau</span>.
                    </h2>
                </motion.div>

                {/* Panneau de l'étape en cours */}
                <div className="absolute left-4 right-4 bottom-24 md:left-12 md:right-auto md:bottom-28 md:max-w-md">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={active}
                            initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
                            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                            exit={{ opacity: 0, y: -12, filter: "blur(8px)" }}
                            transition={{ duration: 0.45, ease: [0.21, 0.47, 0.32, 0.98] }}
                            className="rounded-3xl bg-black/45 backdrop-blur-xl border border-white/15 p-6 text-white shadow-2xl"
                        >
                            <p className="text-[11px] tracking-[0.25em] uppercase text-white/70">
                                Étape {active + 1} / {STEPS.length} · {STEPS[active].kicker}
                            </p>
                            <h3 className="mt-2 text-2xl md:text-3xl tracking-tight">{STEPS[active].title}</h3>
                            <p className="mt-3 text-sm md:text-base text-white/80 leading-relaxed">{STEPS[active].text}</p>
                            <div className="mt-4 flex gap-1.5">
                                {STEPS.map((_, i) => (
                                    <span
                                        key={i}
                                        className={`h-1 rounded-full transition-all duration-500 ${
                                            i <= active ? "w-8 bg-white" : "w-4 bg-white/30"
                                        }`}
                                    />
                                ))}
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Invitation à défiler */}
                <motion.p
                    style={{ opacity: hintOpacity }}
                    className="absolute top-[42%] left-0 right-0 text-center text-[11px] tracking-[0.3em] uppercase text-white/80 pointer-events-none"
                >
                    Faites défiler pour monter
                </motion.p>
            </div>
        </section>
    );
}
