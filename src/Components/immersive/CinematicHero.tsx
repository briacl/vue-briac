import { ReactNode, useEffect, useRef, useState } from "react";
import { motion, MotionValue, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ChevronDown } from "lucide-react";
import poster from "@/assets/img/briac-107.jpg";
import { useRamp } from "./useRamp";

// Vidéo SIV (parapente) en fond : mode « background » de Vimeo = muet, boucle, sans contrôles.
const VIDEO_SRC =
    "https://player.vimeo.com/video/692728254?h=ff2123effc&background=1&autoplay=1&loop=1&muted=1&autopause=0";

const GRADIENT_TEXT = "bg-gradient-to-br from-[#6db3ff] to-[#f36bf0] bg-clip-text text-transparent";

type Range = [number, number, number, number];
type Mode = "first" | "mid" | "last";

/**
 * Un « plan » de texte : apparaît (flou → net), reste, puis disparaît, selon la progression du scroll.
 * `first` : déjà visible au départ ; `last` : reste visible jusqu'à la fin.
 * Les bornes doivent rester dans [0, 1] (limite des animations liées au scroll de framer-motion).
 */
function Beat({
    progress,
    range,
    mode = "mid",
    children,
}: {
    progress: MotionValue<number>;
    range: Range;
    mode?: Mode;
    children: ReactNode;
}) {
    const [a, b, c, d] = range;
    const input = mode === "first" ? [c, d] : mode === "last" ? [a, b] : range;
    const opacity = useRamp(progress, input, mode === "first" ? [1, 0] : mode === "last" ? [0, 1] : [0, 1, 1, 0]);
    const y = useRamp(progress, input, mode === "first" ? [0, -32] : mode === "last" ? [32, 0] : [32, 0, 0, -32]);
    const blur = useRamp(progress, input, mode === "first" ? [0, 14] : mode === "last" ? [14, 0] : [14, 0, 0, 14]);
    const filter = useTransform(blur, (v) => `blur(${v}px)`);

    return (
        <motion.div
            style={{ opacity, y, filter }}
            className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 pointer-events-none"
        >
            {children}
        </motion.div>
    );
}

function Headline({ children }: { children: ReactNode }) {
    return (
        <h2 className="text-5xl sm:text-7xl lg:text-8xl font-normal tracking-tighter leading-[0.95] text-white">
            {children}
        </h2>
    );
}

function Sub({ children }: { children: ReactNode }) {
    return (
        <p className="mt-6 text-xs sm:text-sm tracking-[0.3em] uppercase text-white/80 drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]">
            {children}
        </p>
    );
}

const BEATS: { range: Range; mode: Mode; title: ReactNode; sub: string }[] = [
    {
        range: [0, 0, 0.2, 0.28],
        mode: "first",
        title: <span className={GRADIENT_TEXT}>Briac Le Meillat</span>,
        sub: "Étudiant en réseaux & télécoms · IUT de Béthune",
    },
    {
        range: [0.3, 0.38, 0.5, 0.58],
        mode: "mid",
        title: (
            <>
                <span className={GRADIENT_TEXT}>Réseaux</span> &amp; télécoms.
            </>
        ),
        sub: "Eiffage · Multivrac",
    },
    {
        range: [0.6, 0.68, 0.78, 0.86],
        mode: "mid",
        title: <span>Montagne.</span>,
        sub: "Parapente · alpinisme · trail · ski",
    },
    {
        range: [0.88, 0.94, 1, 1],
        mode: "last",
        title: (
            <>
                Les <span className={GRADIENT_TEXT}>Contamines</span>,<br />4 mois par an.
            </>
        ),
        sub: "Faites défiler pour découvrir mon parcours",
    },
];

/**
 * Idée A — hero cinématique : vidéo plein écran + titres qui se succèdent au scroll.
 * Scène épinglée (sticky) dans un bloc haut de 400 svh ; la page blanche remonte à la fin.
 */
export default function CinematicHero() {
    const reduced = useReducedMotion();
    const ref = useRef<HTMLElement>(null);
    const iframeRef = useRef<HTMLIFrameElement>(null);
    const [videoReady, setVideoReady] = useState(false);
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

    // La vidéo n'apparaît qu'une fois réellement en lecture (événement Vimeo « play ») :
    // tant qu'elle ne joue pas (chargement, blocage), la photo reste visible.
    useEffect(() => {
        const onMessage = (event: MessageEvent) => {
            if (event.origin !== "https://player.vimeo.com") return;
            let data: unknown = event.data;
            if (typeof data === "string") {
                try {
                    data = JSON.parse(data);
                } catch {
                    return;
                }
            }
            const name = (data as { event?: string } | null)?.event;
            if (name === "play" || name === "playProgress" || name === "timeupdate") setVideoReady(true);
        };
        window.addEventListener("message", onMessage);
        return () => window.removeEventListener("message", onMessage);
    }, []);

    const subscribeToPlayer = () => {
        const target = iframeRef.current?.contentWindow;
        if (!target) return;
        for (const value of ["play", "playProgress"]) {
            target.postMessage(JSON.stringify({ method: "addEventListener", value }), "https://player.vimeo.com");
        }
    };

    const zoom = useRamp(scrollYProgress, [0, 1], [1, 1.14]);
    const shade = useRamp(scrollYProgress, [0, 1], [0.25, 0.6]);
    const hintOpacity = useRamp(scrollYProgress, [0, 0.05], [1, 0]);

    if (reduced) {
        // Version sans mouvement : photo fixe et texte posé, pas de vidéo ni de scroll piloté.
        return (
            <section id="top" className="relative w-full min-h-[100svh] bg-black overflow-hidden flex items-center">
                <img src={poster} alt="" className="absolute inset-0 w-full h-full object-cover opacity-70" />
                <div className="relative z-10 w-full px-6 py-32 text-center text-white">
                    <Headline>
                        <span className={GRADIENT_TEXT}>Briac Le Meillat</span>
                    </Headline>
                    <Sub>Réseaux &amp; télécoms · Montagne · Les Contamines</Sub>
                </div>
            </section>
        );
    }

    return (
        <section id="top" ref={ref} className="relative w-full h-[400svh]">
            <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-black">
                {/* Fond : photo (poster) puis vidéo qui apparaît en fondu quand elle est prête */}
                <motion.div style={{ scale: zoom }} className="absolute inset-0">
                    <img src={poster} alt="" className="absolute inset-0 w-full h-full object-cover" />
                    <iframe
                        ref={iframeRef}
                        title="Vidéo de parapente en fond"
                        src={VIDEO_SRC}
                        allow="autoplay; fullscreen"
                        loading="eager"
                        onLoad={subscribeToPlayer}
                        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[max(100vw,177.78svh)] h-[max(100svh,56.25vw)] border-0 pointer-events-none transition-opacity duration-[1500ms] ${
                            videoReady ? "opacity-100" : "opacity-0"
                        }`}
                    />
                </motion.div>

                {/* Assombrissement progressif + vignette pour la lisibilité */}
                <motion.div style={{ opacity: shade }} className="absolute inset-0 bg-black" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/60" />

                {/* Plans de texte */}
                {BEATS.map((beat, i) => (
                    <Beat key={i} progress={scrollYProgress} range={beat.range} mode={beat.mode}>
                        <Headline>{beat.title}</Headline>
                        <Sub>{beat.sub}</Sub>
                    </Beat>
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
