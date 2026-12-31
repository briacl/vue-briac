import { ReactNode, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, MotionValue, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { Link } from "react-router-dom";
import { Expand, X } from "lucide-react";
import { WordReveal } from "./micro";
import { useRamp } from "./useRamp";
import { useVimeoBackground } from "./useVimeoBackground";

import category6a from "@/assets/illustrations/Category-6A-Cable-Hero.webp";
import iutImage from "@/assets/illustrations/image_d259a698-scaled.jpg";
import datacenter from "@/assets/illustrations/datacenter-hybride.png";
import rack from "@/assets/illustrations/rack.jpg";
import mcfly from "@/assets/projects/mcfly.png";
import harnesEntree from "@/assets/illustrations/piscine_harnes_accueil.jpeg";
import harnesAerien from "@/assets/illustrations/centre-aquatique-harnes-2-scaled.jpg";
import harnesBassin from "@/assets/illustrations/piscine_harnes_interieur.jpeg";
import dlink28 from "@/assets/illustrations/dlink-28ports.png";
import dlink52 from "@/assets/illustrations/dlink_52ports.webp";
import montBlanc from "@/assets/img/briac-106.jpg";
import miage from "@/assets/img/briac-105.jpg";
import armancette from "@/assets/img/briac-103.jpg";
import seracs from "@/assets/img/briac-107.jpg";
import foehn from "@/assets/img/briac-108.jpg";
import vallee from "@/assets/img/briac-104.jpg";
import certPython1 from "@/assets/certifications/certification-python-essential-1-from-cisco.png";
import certPython2 from "@/assets/certifications/certification-python-essential-2-from-cisco.png";
import certCcna from "@/assets/certifications/certification-ccna-srwe-from-cisco.png";

/* ------------------------------------------------------------------ */
/* Contenu (textes repris de l'accueil ; brouillons signalés)          */
/* ------------------------------------------------------------------ */

type Theme = "dark" | "light";

interface Card {
    image: string;
    alt: string;
    href?: string;
    /** Ratio de la carte (par défaut 3/2) ; 16/9 pour une capture de site, afin de ne pas la rogner. */
    ratio?: string;
}

/** Badge ; avec `image`, un clic l'affiche en grand (certifications). */
interface BadgeItem {
    label: string;
    image?: string;
}

type Backdrop =
    | { type: "video"; src: string; fallback: string }
    | { type: "blur"; image: string }
    | { type: "large"; image: string }
    | { type: "photo"; image: string };

interface SplitStage {
    kind: "split";
    label: string;
    theme: Theme;
    kicker: string;
    title: string;
    paragraphs: string[];
    bullets?: string[];
    /** Vignettes de matériel sous les puces (photos produit sur fond blanc). */
    hardware?: { image: string; model: string }[];
    /** Sources des images, repliées derrière « crédits images » en bas à droite. */
    credits?: { label: string; href: string }[];
    badgeGroups?: { label: string; items: BadgeItem[] }[];
    backdrop: Backdrop;
    card?: Card;
    /** Plusieurs images à droite (empilées ; côte à côte sur mobile), à la place de `card`. */
    cards?: Card[];
}

interface GalleryStage {
    kind: "gallery";
    label: string;
    theme: Theme;
    kicker: string;
    title: string;
    paragraphs: string[];
    /** `short` : titre court de la photo, affiché sur le bouton « suivant ». */
    photos: { src: string; caption: string; short: string }[];
}

interface FinaleStage {
    kind: "finale";
    label: string;
    theme: Theme;
    image: string;
}

type Stage = SplitStage | GalleryStage | FinaleStage;

const STAGES: Stage[] = [
    {
        kind: "split",
        label: "Multivrac",
        theme: "dark",
        kicker: "Multivrac S.A. (port du Havre) · Mars 2023",
        title: "Stagiaire maintenance réseaux de télécommunications",
        paragraphs: [
            "Observation, au sein du service informatique, de la gestion quotidienne du réseau dans un contexte mixte : réseau d'automates, réseau de supervision et réseau tertiaire.",
            "Images aériennes filmées au drone, avec l'autorisation de l'entreprise.",
        ],
        backdrop: { type: "video", src: "https://player.vimeo.com/video/697009477", fallback: category6a },
        card: { image: category6a, alt: "Câblage réseau en baie" },
    },
    {
        kind: "split",
        label: "IUT",
        theme: "dark",
        kicker: "IUT de Béthune · Réseaux & Télécoms",
        title: "Étudier les réseaux",
        paragraphs: ["À l'IUT, j'ai découvert l'administration et la supervision de réseaux informatiques."],
        // Technologies étudiées et certifications : reprises des sections de l'accueil
        badgeGroups: [
            {
                label: "Technologies étudiées",
                items: [
                    "TCP/IP (IPv4, IPv6)",
                    "WLAN WPA2-Entreprise",
                    "Réseaux Microsoft",
                    "Active Directory",
                    "VoIP CISCO",
                    "VoIP SIP Asterisk",
                    "Python",
                    "Typescript",
                    "React",
                    "TailwindCSS",
                ].map((label) => ({ label })),
            },
            {
                label: "Certifications Cisco · cliquez pour agrandir",
                items: [
                    { label: "Python Essential 1", image: certPython1 },
                    { label: "Python Essential 2", image: certPython2 },
                    { label: "CCNA SRWE", image: certCcna },
                ],
            },
        ],
        backdrop: { type: "blur", image: iutImage },
        card: { image: iutImage, alt: "Commutateurs réseau" },
    },
    {
        kind: "split",
        label: "Eiffage",
        theme: "light",
        kicker: "SCTG Développement pour Eiffage Énergies · Juin 2026",
        title: "Stagiaire technicien réseaux",
        paragraphs: [
            "Dans le cadre de la construction du nouveau siège d'Eiffage Énergies, stage de technicien réseau pendant le déploiement des réseaux GTB et tertiaires, aux côtés de l'ingénieur ayant dessiné l'infrastructure.",
        ],
        bullets: [
            "mise en œuvre et contrôle de segmentation L2 (VLAN)",
            "mise en œuvre et déploiement de réseaux WLAN",
            "mise en œuvre et déploiement de routage intra-site",
        ],
        backdrop: { type: "large", image: datacenter },
        card: { image: rack, alt: "Baie réseau : commutateurs et pare-feu" },
    },
    {
        kind: "split",
        label: "McFly",
        theme: "dark",
        kicker: "SCTG Développement pour McFly Parapente Chamonix · Été 2026",
        title: "Développement web",
        paragraphs: ["Maintenance et modification du site web de l'école de parapente McFly de Chamonix."],
        backdrop: { type: "blur", image: mcfly },
        card: { image: mcfly, alt: "Site web de McFly Parapente", href: "https://www.mcfly-parapente.com/", ratio: "16 / 9" },
    },
    {
        // BROUILLON : texte à retoucher
        kind: "split",
        label: "Harnes",
        theme: "dark",
        kicker: "Nouvelle Piscine de Harnes · Décembre 2026",
        title: "Stagiaire technicien réseaux",
        paragraphs: [
            "Dans le cadre de la mise en place de l'infrastructure réseau de la nouvelle piscine de la ville de Harnes, stage aux côtés de l'ingénieur réseau en charge du projet.",
        ],
        bullets: ["installation de 4 commutateurs D-Link", "configuration de ces 4 commutateurs"],
        hardware: [
            { image: dlink28, model: "DGS-1210-28MP" },
            { image: dlink52, model: "DGS-1210-52" },
        ],
        credits: [
            {
                label: "La Voix du Nord, 7 avril 2025",
                href: "https://www.lavoixdunord.fr/1573264/article/2025-04-07/harnes-une-nouvelle-piscine-qui-divise-et-une-majorite-qui-se-fissure-sur-un-air",
            },
            { label: "Mag de l'agglo Lens-Liévin", href: "https://mag.agglo-lenslievin.fr/piscine-harnes-extension-lievin/" },
            {
                label: "La Voix du Nord, 7 août 2024",
                href: "https://www.lavoixdunord.fr/1490590/article/2024-08-07/equipements-cout-calendrier-tout-savoir-sur-le-futur-centre-aquatique-de-harnes",
            },
        ],
        backdrop: { type: "photo", image: harnesEntree },
        cards: [
            { image: harnesAerien, alt: "Piscine de Harnes : vue aérienne du projet", ratio: "16 / 9" },
            { image: harnesBassin, alt: "Piscine de Harnes : vue intérieure du bassin", ratio: "16 / 9" },
        ],
    },
    {
        kind: "split",
        label: "Parapente",
        theme: "dark",
        kicker: "Parapente",
        title: "Voler",
        paragraphs: [
            "Je fais du parapente depuis 2019, ai obtenu mon Brevet Init par la suite, et depuis je vole en fonction des occasions aux Contamines, à St Gervais, à Passy, et à Chamonix.",
        ],
        backdrop: { type: "video", src: "https://player.vimeo.com/video/692728254?h=ff2123effc", fallback: seracs },
    },
    {
        kind: "gallery",
        label: "Montagne",
        theme: "dark",
        kicker: "Montagne",
        title: "4 mois par an aux Contamines",
        paragraphs: [
            "Quatre mois par an, la vallée des Contamines est mon quotidien. Ces images sont prises autour de chez moi. Trail, parapente, ski, alpinisme : voilà mon jardin.",
        ],
        photos: [
            { src: montBlanc, caption: "le mont Blanc", short: "Mont Blanc" },
            { src: miage, caption: "le dernier dôme de Miage", short: "Miage" },
            { src: armancette, caption: "combe d'Armancette", short: "Armancette" },
            { src: seracs, caption: "séracs à la Jonction", short: "La Jonction" },
            { src: foehn, caption: "fœhn sur l'arrête des bosses", short: "Fœhn" },
        ],
    },
    {
        kind: "finale",
        label: "Contamines",
        theme: "dark",
        image: vallee,
    },
];

/* ------------------------------------------------------------------ */
/* Chronologie : durées en svh de défilement                           */
/* ------------------------------------------------------------------ */

// 0 = plan-titre, 1-6 = étapes en deux colonnes, 7 = galerie, 8 = finale
const BOUNDS = [0, 100, 200, 300, 400, 500, 600, 700, 1000, 1100];
const TRAVEL = BOUNDS[BOUNDS.length - 1];
const COUNT = STAGES.length; // étapes numérotées 1..COUNT
const LAST = COUNT; // index du dernier plan (le plan-titre a l'index 0)
const FADE = 0.012;

const startOf = (i: number) => BOUNDS[i] / TRAVEL;
const endOf = (i: number) => BOUNDS[i + 1] / TRAVEL;

/** Fondu enchaîné d'un plan avec ses voisins (bornes dans [0, 1]). */
function fadeWindow(i: number) {
    const s = startOf(i);
    const e = endOf(i);
    return i === LAST
        ? { input: [s - FADE, s + FADE], output: [0, 1] }
        : { input: [s - FADE, s + FADE, e - FADE, e + FADE], output: [0, 1, 1, 0] };
}

/** Index du plan en cours pour une progression `p` de la scène (0 = plan-titre, 1 à 8 = étapes). */
export function stageIndexAt(p: number): number {
    let index = 0;
    for (let i = 1; i <= LAST; i++) if (p >= startOf(i) - 0.001) index = i;
    return index;
}

/** Titres des « épisodes », dans l'ordre (étape n = STAGE_LABELS[n - 1]). */
export const STAGE_LABELS = STAGES.map((stage) => stage.label);
export const STAGE_COUNT = COUNT;

// Galerie : index du plan (1-based) et découpage en photos
const GALLERY_INDEX = STAGES.findIndex((stage) => stage.kind === "gallery") + 1;
const GALLERY = STAGES[GALLERY_INDEX - 1] as GalleryStage;
const PHOTO_COUNT = GALLERY.photos.length;
const photoSpan = () => (endOf(GALLERY_INDEX) - startOf(GALLERY_INDEX)) / PHOTO_COUNT; // en fraction de scène
const PHOTO_SVH = (BOUNDS[GALLERY_INDEX + 1] - BOUNDS[GALLERY_INDEX]) / PHOTO_COUNT; // en svh

/**
 * Prochaine « page » à proposer au visiteur pour une progression `p` de la scène :
 * dans la galerie, la photo suivante ; ensuite seulement l'étape finale. `null` = rien à proposer.
 */
export function nextStepAt(p: number): { label: string; target: string } | null {
    const index = stageIndexAt(p);
    if (index >= STAGE_COUNT) return null;
    if (index === GALLERY_INDEX) {
        const k = Math.min(PHOTO_COUNT - 1, Math.max(0, Math.floor((p - startOf(index) + 0.001) / photoSpan())));
        if (k < PHOTO_COUNT - 1) return { label: GALLERY.photos[k + 1].short, target: `etape-${GALLERY_INDEX}-photo-${k + 1}` };
    }
    return { label: STAGE_LABELS[index], target: `etape-${index + 1}` };
}

/** Certificat (ou toute image) affiché en grand, avec bouton de fermeture, clic extérieur et Échap. */
function ImageViewer({ image, onClose }: { image: { src: string; alt: string } | null; onClose: () => void }) {
    useEffect(() => {
        if (!image) return;
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [image, onClose]);

    return (
        <AnimatePresence>
            {image && (
                <motion.div
                    role="dialog"
                    aria-modal="true"
                    aria-label={image.alt}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    onClick={onClose}
                    className="fixed inset-0 z-[200] flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 md:p-10"
                >
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Fermer"
                        className="absolute top-5 right-5 md:top-8 md:right-8 w-11 h-11 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-colors"
                    >
                        <X size={22} />
                    </button>
                    <motion.img
                        src={image.src}
                        alt={image.alt}
                        initial={{ scale: 0.94, y: 16 }}
                        animate={{ scale: 1, y: 0 }}
                        exit={{ scale: 0.96 }}
                        transition={{ duration: 0.4, ease: [0.21, 0.47, 0.32, 0.98] }}
                        onClick={(e) => e.stopPropagation()}
                        className="max-w-full max-h-full rounded-xl shadow-2xl bg-white"
                    />
                </motion.div>
            )}
        </AnimatePresence>
    );
}

/* ------------------------------------------------------------------ */
/* Fonds                                                               */
/* ------------------------------------------------------------------ */

const KEN_BURNS = 0.12;

function VideoLayer({ src, fallback, mounted }: { src: string; fallback: string; mounted: boolean }) {
    const { iframeRef, ready, subscribe } = useVimeoBackground();
    const url = `${src}${src.includes("?") ? "&" : "?"}background=1&autoplay=1&loop=1&muted=1&autopause=0`;
    return (
        <div className="absolute inset-0 bg-black">
            <img src={fallback} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover blur-2xl brightness-50 scale-110" />
            {mounted && (
                <iframe
                    ref={iframeRef}
                    title="Vidéo en fond"
                    src={url}
                    allow="autoplay; fullscreen"
                    onLoad={subscribe}
                    className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[max(100vw,177.78svh)] h-[max(100svh,56.25vw)] border-0 pointer-events-none transition-opacity duration-[1500ms] ${
                        ready ? "opacity-100" : "opacity-0"
                    }`}
                />
            )}
            <div className="absolute inset-0 bg-black/40" />
        </div>
    );
}

function BlurLayer({ image }: { image: string }) {
    return (
        <div className="absolute inset-0 bg-black">
            <img src={image} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover blur-3xl brightness-[0.45] saturate-125 scale-125" />
        </div>
    );
}

/** Schéma en grand, calé à droite sur fond blanc ; fondu vers le blanc à gauche pour laisser la place au texte. */
function LargeLayer({ image }: { image: string }) {
    return (
        <div className="absolute inset-0 bg-white">
            {/* Deux masques imbriqués (horizontal puis vertical) : le schéma s'estompe sur tous ses bords,
                le fond gris clair du fichier ne dessine donc aucun rectangle. */}
            <div
                className="absolute right-0 top-0 bottom-0 w-[82%] opacity-45 md:opacity-100"
                style={{
                    WebkitMaskImage: "linear-gradient(to right, transparent 0%, transparent 14%, black 48%, black 88%, transparent 100%)",
                    maskImage: "linear-gradient(to right, transparent 0%, transparent 14%, black 48%, black 88%, transparent 100%)",
                }}
            >
                <div
                    className="absolute inset-0"
                    style={{
                        WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)",
                        maskImage: "linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)",
                    }}
                >
                    <img src={image} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-contain mix-blend-multiply" />
                </div>
            </div>
        </div>
    );
}

/** Photo nette en plein écran, assombrie pour que le texte et les images restent lisibles. */
function PhotoLayer({ image }: { image: string }) {
    return (
        <div className="absolute inset-0 bg-black">
            <img src={image} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover brightness-[0.6]" />
        </div>
    );
}

function GalleryLayer({ stage, index, progress }: { stage: GalleryStage; index: number; progress: MotionValue<number> }) {
    const s = startOf(index);
    const e = endOf(index);
    const w = (e - s) / stage.photos.length;
    return (
        <div className="absolute inset-0 bg-black">
            {stage.photos.map((photo, k) => (
                <GalleryPhoto key={photo.src} photo={photo} from={s + k * w} to={s + (k + 1) * w} first={k === 0} last={k === stage.photos.length - 1} progress={progress} />
            ))}
        </div>
    );
}

function GalleryPhoto({
    photo,
    from,
    to,
    first,
    last,
    progress,
}: {
    photo: { src: string; caption: string };
    from: number;
    to: number;
    first: boolean;
    last: boolean;
    progress: MotionValue<number>;
}) {
    const f = 0.008;
    const input = first ? [to - f, to + f] : last ? [from - f, from + f] : [from - f, from + f, to - f, to + f];
    const output = first ? [1, 0] : last ? [0, 1] : [0, 1, 1, 0];
    const opacity = useRamp(progress, input, output);
    const zoom = useRamp(progress, [from, to], [1, 1 + KEN_BURNS]);
    return (
        <motion.div style={{ opacity }} className="absolute inset-0">
            <motion.img src={photo.src} alt={photo.caption} style={{ scale: zoom }} className="absolute inset-0 w-full h-full object-cover" />
            <p className="absolute top-28 right-6 md:right-16 text-xs md:text-sm tracking-[0.25em] font-neutra-demisc text-white/90 text-right">
                {photo.caption}
            </p>
        </motion.div>
    );
}

function FinaleLayer({ image, index, progress }: { image: string; index: number; progress: MotionValue<number> }) {
    const zoom = useRamp(progress, [startOf(index), endOf(index)], [1, 1 + KEN_BURNS]);
    return (
        <div className="absolute inset-0 bg-black">
            <motion.img src={image} alt="La vallée des Contamines" style={{ scale: zoom }} className="absolute inset-0 w-full h-full object-cover brightness-[0.62]" />
            {/* Pied de page : fond noir qui s'estompe vers le haut, copyright */}
            <div className="absolute inset-x-0 bottom-0 h-44 md:h-52 bg-gradient-to-t from-black via-black/80 to-transparent pointer-events-none" />
            <p className="absolute inset-x-0 bottom-6 md:bottom-8 text-center text-xs md:text-sm tracking-wide text-white/70 pointer-events-none">
                Copyright © {new Date().getFullYear()} Briac Le Meillat
            </p>
        </div>
    );
}

/** Un plan de fond : fondu enchaîné + voile dégradé du côté du texte (aucun cadre). */
function StageBackdrop({
    stage,
    index,
    progress,
    active,
}: {
    stage: Stage;
    index: number;
    progress: MotionValue<number>;
    active: number;
}) {
    const { input, output } = fadeWindow(index);
    const opacity = useRamp(progress, input, output);
    const veil = stage.theme === "light" ? "from-white via-white/60 to-transparent" : "from-black/75 via-black/35 to-transparent";
    return (
        <motion.div style={{ opacity }} className="absolute inset-0">
            {stage.kind === "split" && stage.backdrop.type === "video" && (
                <VideoLayer src={stage.backdrop.src} fallback={stage.backdrop.fallback} mounted={Math.abs(active - index) <= 1} />
            )}
            {stage.kind === "split" && stage.backdrop.type === "blur" && <BlurLayer image={stage.backdrop.image} />}
            {stage.kind === "split" && stage.backdrop.type === "large" && <LargeLayer image={stage.backdrop.image} />}
            {stage.kind === "split" && stage.backdrop.type === "photo" && <PhotoLayer image={stage.backdrop.image} />}
            {stage.kind === "gallery" && <GalleryLayer stage={stage} index={index} progress={progress} />}
            {stage.kind === "finale" && <FinaleLayer image={stage.image} index={index} progress={progress} />}
            {stage.kind !== "finale" && <div className={`absolute inset-0 bg-gradient-to-r ${veil} md:w-[68%] pointer-events-none`} />}
            {stage.kind === "finale" && <div className="absolute inset-0 bg-black/30 pointer-events-none" />}
        </motion.div>
    );
}

/* ------------------------------------------------------------------ */
/* Premier plan                                                        */
/* ------------------------------------------------------------------ */

/** Image de l'étape, à droite : crossfade avec les voisines, lien éventuel. */
function StageCard({
    stage,
    index,
    progress,
    active,
    onOpenImage,
}: {
    stage: SplitStage;
    index: number;
    progress: MotionValue<number>;
    active: number;
    onOpenImage: (src: string, alt: string) => void;
}) {
    const { input, output } = fadeWindow(index);
    const opacity = useRamp(progress, input, output);
    const scale = useRamp(progress, [startOf(index), endOf(index)], [1.04, 1]);
    const cards = stage.cards ?? (stage.card ? [stage.card] : []);
    if (cards.length === 0) return null;
    const stacked = cards.length > 1;
    // Toutes les étapes sont superposées : seule celle affichée doit recevoir les clics et le clavier.
    const current = active === index;
    const clickable = `block w-full min-w-0 transition-transform duration-500 hover:scale-[1.02] ${current ? "pointer-events-auto" : ""}`;
    return (
        <motion.div
            style={{ opacity, scale }}
            className="absolute left-0 right-0 top-[12%] h-[25%] md:inset-y-0 md:left-auto md:w-1/2 md:h-auto flex items-center justify-center px-6 md:px-16 pointer-events-none"
        >
            {/* `vimeod` (app.css) : même inclinaison en perspective que les vidéos de l'accueil, dès 1024 px.
                Images empilées : largeur bornée par la hauteur d'écran pour que la pile tienne entière. */}
            <div className={`w-full max-h-full vimeod ${stacked ? "flex md:flex-col gap-3 md:gap-6 md:max-w-[min(520px,55svh)]" : "max-w-[560px]"}`}>
                {cards.map(({ image, alt, href, ratio = "3 / 2" }) => {
                    const picture = (
                        <img
                            src={image}
                            alt={alt}
                            style={{ aspectRatio: ratio }}
                            className={`w-full min-w-0 object-cover border border-white/15 shadow-[0_30px_80px_rgba(0,0,0,0.5)] ${stacked ? "rounded-2xl md:rounded-[1.75rem]" : "rounded-[2rem]"}`}
                        />
                    );
                    return href ? (
                        <a key={image} href={href} target="_blank" rel="noopener noreferrer" tabIndex={current ? 0 : -1} className={clickable}>
                            {picture}
                        </a>
                    ) : (
                        <button
                            key={image}
                            type="button"
                            onClick={() => onOpenImage(image, alt)}
                            aria-label={`Agrandir : ${alt}`}
                            tabIndex={current ? 0 : -1}
                            className={`cursor-zoom-in ${clickable}`}
                        >
                            {picture}
                        </button>
                    );
                })}
            </div>
        </motion.div>
    );
}

const EASE = [0.21, 0.47, 0.32, 0.98] as const;

function Appear({ delay, children, className = "" }: { delay: number; children: ReactNode; className?: string }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.7, delay, ease: EASE }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

/** Texte posé directement sur le fond (aucune boîte) ; apparition mot à mot comme sur la démo D. */
function StageText({ stage, onOpenImage }: { stage: SplitStage | GalleryStage; onOpenImage: (src: string, alt: string) => void }) {
    const light = stage.theme === "light";
    const strong = light ? "text-zinc-900" : "text-white";
    const soft = light ? "text-zinc-600" : "text-white/80";
    const faint = light ? "text-zinc-500" : "text-white/60";
    const badge = light ? "bg-zinc-900/5 border-zinc-300 text-zinc-800" : "bg-white/10 border-white/25 text-white";
    const groups = stage.kind === "split" ? stage.badgeGroups : undefined;
    const bullets = stage.kind === "split" ? stage.bullets : undefined;
    const hardware = stage.kind === "split" ? stage.hardware : undefined;

    return (
        <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, y: -12, filter: "blur(8px)" }}
            transition={{ duration: 0.4, ease: EASE }}
            className="max-w-xl font-neutra-book"
        >
            <p className={`text-xs md:text-sm tracking-widest font-neutra-bookitalic ${soft}`}>{stage.kicker}</p>
            <h3 className={`mt-2 text-2xl md:text-5xl tracking-tight leading-tight font-neutra-demisc ${strong}`}>
                <WordReveal text={stage.title} />
            </h3>
            {stage.paragraphs.map((text) => (
                <p key={text} className={`mt-3 md:mt-5 text-sm md:text-lg font-neutra-light leading-relaxed ${soft}`}>
                    <WordReveal text={text} />
                </p>
            ))}
            {bullets && (
                <ul className={`mt-3 md:mt-4 list-disc pl-5 text-sm md:text-lg leading-relaxed ${soft}`}>
                    {bullets.map((item, i) => (
                        <motion.li
                            key={item}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.8 + i * 0.12, ease: EASE }}
                        >
                            {item}
                        </motion.li>
                    ))}
                </ul>
            )}
            {hardware && (
                <Appear delay={1.1} className="mt-4 md:mt-6 flex gap-3">
                    {hardware.map(({ image, model }) => (
                        <figure key={model} className="flex-1 min-w-0 max-w-[260px]">
                            {/* Le cadrage 1000 × 340 coupe les marges vides au-dessus et au-dessous de l'appareil */}
                            <button
                                type="button"
                                onClick={() => onOpenImage(image, `Commutateur D-Link ${model}`)}
                                aria-label={`Agrandir : commutateur D-Link ${model}`}
                                className="block w-full rounded-xl md:rounded-2xl bg-white p-1.5 md:p-2 cursor-zoom-in transition-transform duration-300 hover:scale-[1.03]"
                            >
                                <img src={image} alt={`Commutateur D-Link ${model}`} className="w-full aspect-[1000/340] object-cover" />
                            </button>
                            <figcaption className={`mt-1.5 text-[10px] md:text-xs tracking-widest ${faint}`}>D-Link {model}</figcaption>
                        </figure>
                    ))}
                </Appear>
            )}
            {groups?.map((group, g) => (
                <div key={group.label} className="mt-4 md:mt-6">
                    <Appear delay={0.5 + g * 0.2}>
                        <p className={`text-[10px] md:text-[11px] tracking-[0.22em] uppercase ${faint}`}>{group.label}</p>
                    </Appear>
                    <div className="mt-2 flex flex-wrap gap-1.5 md:gap-2">
                        {group.items.map((item, i) => (
                            <Appear key={item.label} delay={0.7 + g * 0.3 + i * 0.05}>
                                {item.image ? (
                                    <button
                                        type="button"
                                        onClick={() => onOpenImage(item.image!, item.label)}
                                        aria-label={`Afficher le certificat ${item.label} en grand`}
                                        className={`inline-flex items-center gap-1.5 px-2.5 md:px-3.5 py-1 md:py-1.5 rounded-full border text-[11px] md:text-sm cursor-pointer transition-all duration-300 hover:scale-105 hover:bg-white/20 ${badge}`}
                                    >
                                        {item.label}
                                        <Expand size={12} className="opacity-70" />
                                    </button>
                                ) : (
                                    <span className={`inline-block px-2.5 md:px-3.5 py-1 md:py-1.5 rounded-full border text-[11px] md:text-sm ${badge}`}>
                                        {item.label}
                                    </span>
                                )}
                            </Appear>
                        ))}
                    </div>
                </div>
            ))}
        </motion.div>
    );
}

/** « crédits images » très discret ; un clic déplie les liens vers les sources. */
function ImageCredits({ credits }: { credits: { label: string; href: string }[] }) {
    const [open, setOpen] = useState(false);
    return (
        <div className="absolute right-3 bottom-2 md:right-5 md:bottom-3 z-10 flex flex-col items-end gap-1.5 font-neutra-book">
            {open && (
                <ul className="max-w-[80vw] rounded-xl bg-black/80 backdrop-blur px-4 py-3 text-xs leading-relaxed text-white/85 text-right">
                    {credits.map(({ label, href }) => (
                        <li key={href}>
                            <a href={href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white">
                                {label}
                            </a>
                        </li>
                    ))}
                </ul>
            )}
            <button
                type="button"
                onClick={() => setOpen((value) => !value)}
                aria-expanded={open}
                className="text-[9px] tracking-wider text-white/35 hover:text-white/70 transition-colors"
            >
                crédits images
            </button>
        </div>
    );
}

/** Étape finale : uniquement le bouton « Contact », centré sur la photo. */
function FinaleText() {
    return (
        <motion.div initial={{ opacity: 1 }} exit={{ opacity: 0, filter: "blur(8px)" }} transition={{ duration: 0.4 }} className="text-center text-white">
            <Appear delay={0.3}>
                <Link
                    to="/contact"
                    className="inline-block px-8 py-3.5 rounded-full text-sm tracking-[0.2em] font-neutra-demisc text-white bg-transparent border-[1.5px] border-white transition-colors duration-300 hover:bg-white hover:text-black"
                >
                    Contact
                </Link>
            </Appear>
        </motion.div>
    );
}

/**
 * Position verticale (en svh) des ancres `etape-n` par rapport au début de l'étape (bouton « suivant »,
 * liens de la navbar). Doit dépasser la durée du fondu enchaîné (FADE × TRAVEL ≈ 12 svh), sinon on
 * arrive au milieu du fondu et les fonds et images sont à moitié transparents.
 */
const ANCHOR_OFFSET_SVH = Math.ceil(FADE * TRAVEL) + 3;

/**
 * Page d'accueil officielle — « Mon parcours, une évolution ».
 * Une scène épinglée de ~1 200 svh : plan-titre, puis 8 étapes (Multivrac, IUT, Eiffage, McFly,
 * Harnes, parapente, galerie de montagne, contact). Fonds plein écran, image à droite, texte
 * posé directement sur le fond, qui apparaît mot à mot.
 */
export default function ParcoursScene() {
    const reduced = useReducedMotion();
    const ref = useRef<HTMLElement>(null);
    const [active, setActive] = useState(0);
    const [viewer, setViewer] = useState<{ src: string; alt: string } | null>(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

    const titleOpacity = useRamp(scrollYProgress, [endOf(0) * 0.7, endOf(0)], [1, 0]);

    useMotionValueEvent(scrollYProgress, "change", (p) => {
        const index = stageIndexAt(p);
        setActive((prev) => (prev === index ? prev : index));
    });

    if (reduced) {
        return (
            <section id="parcours" className="w-full bg-zinc-950 text-white py-24 px-6">
                <div className="mx-auto max-w-5xl">
                    <h2 className="text-4xl md:text-6xl tracking-tighter text-center font-neutra-demi">Mon parcours, une évolution.</h2>
                    <ol className="mt-14 grid gap-14">
                        {STAGES.map((stage, i) => (
                            <li key={stage.label} id={`etape-${i + 1}`}>
                                {stage.kind === "finale" ? (
                                    <Link to="/contact" className="inline-block px-6 py-3 rounded-full bg-white text-zinc-900">
                                        Contact
                                    </Link>
                                ) : (
                                    <>
                                        <p className="mt-2 text-sm uppercase tracking-widest text-white/70">{stage.kicker}</p>
                                        <h3 className="mt-2 text-2xl md:text-4xl">{stage.title}</h3>
                                        {stage.paragraphs.map((t) => (
                                            <p key={t} className="mt-3 text-white/75 leading-relaxed">
                                                {t}
                                            </p>
                                        ))}
                                        {stage.kind === "split" &&
                                            (stage.cards ?? (stage.card ? [stage.card] : [])).map((card) => (
                                                <img key={card.image} src={card.image} alt={card.alt} loading="lazy" className="mt-5 w-full max-w-xl aspect-[3/2] object-cover rounded-[2rem]" />
                                            ))}
                                    </>
                                )}
                            </li>
                        ))}
                    </ol>
                </div>
            </section>
        );
    }

    const current = active >= 1 ? STAGES[active - 1] : undefined;

    return (
        <section id="parcours" ref={ref} className="relative w-full" style={{ height: `${TRAVEL + 100}svh` }}>
            {/* Ancres de navigation (une par étape) */}
            {STAGES.map((_, i) => (
                <span
                    key={i}
                    id={`etape-${i + 1}`}
                    aria-hidden="true"
                    className="absolute left-0 w-px h-px"
                    style={{ top: `${BOUNDS[i + 1] + ANCHOR_OFFSET_SVH}svh` }}
                />
            ))}
            {/* Ancres des photos de la galerie (la première photo est celle de `etape-7`) */}
            {GALLERY.photos.slice(1).map((photo, i) => (
                <span
                    key={photo.src}
                    id={`etape-${GALLERY_INDEX}-photo-${i + 1}`}
                    aria-hidden="true"
                    className="absolute left-0 w-px h-px"
                    style={{ top: `${BOUNDS[GALLERY_INDEX] + (i + 1) * PHOTO_SVH + ANCHOR_OFFSET_SVH}svh` }}
                />
            ))}
            <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-black">
                {/* Fonds (étapes 1 à 8) */}
                {STAGES.map((stage, i) => (
                    <StageBackdrop key={stage.label} stage={stage} index={i + 1} progress={scrollYProgress} active={active} />
                ))}

                {/* Plan-titre */}
                <motion.div style={{ opacity: titleOpacity }} className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center pointer-events-none">
                    {/* Une seule ligne ; apparition mot à mot comme les autres textes */}
                    <h2 className="text-[5.4vw] sm:text-5xl lg:text-6xl whitespace-nowrap tracking-tighter leading-[1.05] font-neutra-demi text-white">
                        <WordReveal text="Mon parcours, une" />
                        <WordReveal
                            text="évolution."
                            delayOffset={3}
                            wordClassName="bg-gradient-to-br from-brand-start-soft to-brand-end-soft bg-clip-text text-transparent"
                        />
                    </h2>
                </motion.div>

                {/* Images à droite */}
                {STAGES.map((stage, i) => (stage.kind === "split" ? <StageCard
                            key={stage.label}
                            stage={stage}
                            index={i + 1}
                            progress={scrollYProgress}
                            active={active}
                            onOpenImage={(src, alt) => setViewer({ src, alt })}
                        /> : null))}

                {/* Texte de l'étape en cours, posé sur le fond */}
                <div
                    className={`absolute left-0 right-0 bottom-32 top-[40%] md:top-0 md:bottom-0 px-6 md:px-16 flex ${
                        current?.kind === "finale" ? "items-center justify-center" : "items-start md:items-center md:w-1/2"
                    }`}
                >
                    <AnimatePresence mode="wait">
                        {current && current.kind !== "finale" && (
                            <StageText key={active} stage={current} onOpenImage={(src, alt) => setViewer({ src, alt })} />
                        )}
                        {current && current.kind === "finale" && <FinaleText key={active} />}
                    </AnimatePresence>
                </div>
                {current?.kind === "split" && current.credits && <ImageCredits key={active} credits={current.credits} />}
            </div>
            <ImageViewer image={viewer} onClose={() => setViewer(null)} />
        </section>
    );
}
