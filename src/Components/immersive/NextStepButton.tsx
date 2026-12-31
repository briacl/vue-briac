import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { nextStepAt } from "./ParcoursScene";
import { scrollToId } from "./chapters";

interface Next {
    label: string;
    target: string;
}

/** Prochaine étape selon la position dans la scène « parcours » (null = rien à proposer). */
function computeNext(): Next | null {
    const scene = document.getElementById("parcours");
    if (!scene) return null;
    const rect = scene.getBoundingClientRect();
    const travel = rect.height - window.innerHeight;
    if (travel <= 0) return null;
    // Scène pas encore atteinte (on est sur la présentation) : le bouton mène au parcours lui-même
    if (rect.top > 8) return { label: "Parcours", target: "parcours" };
    const p = Math.min(1, Math.max(0, -rect.top / travel));
    // Étape suivante ; dans la galerie, la photo suivante ; rien sur la dernière étape.
    return nextStepAt(p);
}

/**
 * Bouton fixe juste au-dessus du sélecteur de démo : une flèche et le titre de l'« épisode » suivant
 * (Multivrac, IUT, Eiffage…). Un clic enchaîne en douceur sur l'étape suivante, sans avoir à défiler.
 */
export default function NextStepButton() {
    const [next, setNext] = useState<Next | null>(null);

    useEffect(() => {
        let frame = 0;
        const update = () => {
            frame = 0;
            const value = computeNext();
            setNext((prev) => (prev?.target === value?.target && prev?.label === value?.label ? prev : value));
        };
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };
        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        return () => {
            if (frame) cancelAnimationFrame(frame);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
        };
    }, []);

    return (
        <div className="fixed left-1/2 -translate-x-1/2 bottom-6 z-[115] pointer-events-none">
            <AnimatePresence>
                {next && (
                    <motion.button
                        key="next"
                        type="button"
                        onClick={() => scrollToId(next.target)}
                        aria-label={`Étape suivante : ${next.label}`}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 12 }}
                        transition={{ duration: 0.4, ease: [0.21, 0.47, 0.32, 0.98] }}
                        className="pointer-events-auto flex items-center gap-3 pl-1.5 pr-5 py-1.5 rounded-full bg-white/80 backdrop-blur-xl border border-black/5 shadow-[0_8px_32px_rgba(0,0,0,0.15)] hover:bg-white transition-colors"
                    >
                        <span className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-start to-brand-end text-white flex items-center justify-center">
                            <motion.span animate={{ y: [0, 3, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}>
                                <ArrowDown size={18} />
                            </motion.span>
                        </span>
                        {/* Animation d'entrée seulement : avec une sortie (`mode="wait"`), le libellé restait bloqué sur une
                            étape intermédiaire quand le défilement en traversait plusieurs d'un coup. */}
                        <motion.span
                            key={next.label}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.25 }}
                            className="text-xs tracking-[0.22em] font-neutra-demisc text-zinc-800 min-w-[5.5rem] text-left"
                        >
                            {next.label}
                        </motion.span>
                    </motion.button>
                )}
            </AnimatePresence>
        </div>
    );
}
