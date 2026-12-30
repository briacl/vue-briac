import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion, useScroll, useSpring } from "framer-motion";

const EASE = [0.21, 0.47, 0.32, 0.98] as const;

/** Fine barre dégradée en haut de page : avancement de la lecture. */
export function ScrollProgressBar() {
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.3 });
    return (
        <motion.div
            aria-hidden="true"
            style={{ scaleX }}
            className="fixed top-0 left-0 right-0 h-[3px] origin-left z-[130] bg-gradient-to-r from-brand-start to-brand-end"
        />
    );
}

/** Texte révélé mot à mot (flou → net, léger décalage) à l'entrée dans l'écran. `\n` = saut de ligne. */
export function WordReveal({
    text,
    className = "",
    wordClassName = "",
    delayOffset = 0,
}: {
    text: string;
    className?: string;
    /** Classe appliquée à chaque mot (ex. dégradé sur un seul mot). */
    wordClassName?: string;
    /** Nombre de mots à attendre avant de commencer (enchaîner plusieurs textes). */
    delayOffset?: number;
}) {
    const reduced = useReducedMotion();
    const ref = useRef<HTMLSpanElement>(null);
    const inView = useInView(ref, { once: true, margin: "-10% 0px -10% 0px" });

    if (reduced) {
        return <span className={className}>{text}</span>;
    }

    let index = delayOffset;
    return (
        <span ref={ref} className={className} aria-label={text}>
            {text.split("\n").map((line, lineIndex, lines) => (
                <span key={lineIndex} aria-hidden="true">
                    {line.split(" ").map((word, wordIndex) => (
                        <motion.span
                            key={wordIndex}
                            initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
                            animate={inView ? { opacity: 1, y: 0, filter: "blur(0px)" } : undefined}
                            transition={{ duration: 0.7, delay: Math.min(index++ * 0.03, 1.2), ease: EASE }}
                            className={`inline-block ${wordClassName}`}
                        >
                            {word}
                            {" "}
                        </motion.span>
                    ))}
                    {lineIndex < lines.length - 1 && <br />}
                </span>
            ))}
        </span>
    );
}

/** Nombre qui compte de 0 à `value` quand il apparaît à l'écran. */
export function Counter({ value, className = "" }: { value: number; className?: string }) {
    const reduced = useReducedMotion();
    const ref = useRef<HTMLSpanElement>(null);
    const inView = useInView(ref, { once: true, margin: "-10% 0px" });
    const [shown, setShown] = useState(reduced ? value : 0);

    useEffect(() => {
        if (!inView || reduced) return;
        const controls = animate(0, value, {
            duration: 1.6,
            ease: EASE,
            onUpdate: (v) => setShown(Math.round(v)),
        });
        return () => controls.stop();
    }, [inView, reduced, value]);

    return (
        <span ref={ref} className={`tabular-nums ${className}`}>
            {shown}
        </span>
    );
}

/** Bande de repères chiffrés, sous la présentation (version « animée » de la page). */
export function StatsStrip({ stats }: { stats: { value: number; label: string }[] }) {
    return (
        <section aria-label="Repères" className="w-full bg-white px-6 pb-8">
            <div className="container mx-auto max-w-6xl grid grid-cols-1 sm:grid-cols-3 gap-10 sm:gap-6 border-t border-zinc-200/70 pt-16">
                {stats.map((stat) => (
                    <div key={stat.label} className="text-center">
                        <Counter
                            value={stat.value}
                            className="text-6xl md:text-7xl tracking-tighter bg-gradient-to-br from-brand-start to-brand-end bg-clip-text text-transparent"
                        />
                        <p className="mt-3 text-sm md:text-base tracking-wide text-zinc-600">{stat.label}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}
