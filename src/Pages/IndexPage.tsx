import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { MapPin, Wind } from "lucide-react";
import Navbar from "@/Components/Navbar";
import Hero from "@/Components/Hero";
import FavoriteProjects from "@/Components/FavoriteProjects";
import TechnologiesEtudiees from "@/Components/TechnologiesEtudiees";
import CertificationCards from "@/Components/CertificationCards";
import Footer from "@/Components/Footer";
import Wave from "@/Components/Wave";
import ChapterNav from "@/Components/immersive/ChapterNav";
import DemoSwitcher from "@/Components/immersive/DemoSwitcher";
import { Chapter, DEMO_NAV_LINKS } from "@/Components/immersive/chapters";
import { getCloudinaryUrl, lightBox } from "@/utils/images";

import th2_103 from "@/assets/img/briac-th2-103.jpg";
import th2_104 from "@/assets/img/briac-th2-104.jpg";
import th2_105 from "@/assets/img/briac-th2-105.jpg";
import th2_106 from "@/assets/img/briac-th2-106.jpg";
import th2_107 from "@/assets/img/briac-th2-107.jpg";
import th2_108 from "@/assets/img/briac-th2-108.jpg";
import eiffage2911 from "@/assets/img/IMG_2911.jpg";
import portrait2906 from "@/assets/img/IMG_2906.jpg";

/* ---------- Styles partagés ---------- */

const APPLE_BEZIER = [0.21, 0.47, 0.32, 0.98] as const;

const SECTION_TEXT = "text-lg font-light leading-relaxed mt-4 mb-4 text-slate-600";

/* ---------- Petits composants ---------- */

/** Apparition au scroll, comme les sections de briac-le-meillat. */
function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-10% 0px -10% 0px" }}
            transition={{ duration: 1, ease: APPLE_BEZIER }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

function Tag({ children }: { children: ReactNode }) {
    return (
        <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-slate-500 bg-white last:mr-0 mr-2 mt-2">
            {children}
        </span>
    );
}

function PhotoCard({ thumb, full, caption }: { thumb: string; full: string; caption: string }) {
    return (
        <div className="bg-slate-200 shadow-lg rounded-lg text-center p-2 mt-8">
            <img
                src={thumb}
                alt={caption}
                onClick={() => lightBox(getCloudinaryUrl(full))}
                className="w-full rounded-lg cursor-pointer"
            />
            <p className="text-sm text-slate-700 mt-4 font-semibold">{caption}</p>
        </div>
    );
}

/**
 * Photo portrait 3:4 : le cadre s'adapte, le fichier n'est pas retouché.
 * L'image est positionnée en absolu dans un cadre à ratio fixe pour ne pas dépendre
 * d'une hauteur en pourcentage.
 */
function PortraitPhoto({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
    return (
        <div
            className={`relative w-full max-w-md mx-auto aspect-[3/4] overflow-hidden rounded-[2rem] cursor-pointer border border-slate-100/80 ${className}`}
            style={{ boxShadow: "0 20px 60px rgba(0,0,0,0.12), 0 4px 16px rgba(0,0,0,0.08)" }}
            onClick={() => lightBox(src)}
        >
            <img src={src} alt={alt} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
        </div>
    );
}

function BulletItem({ icon, label }: { icon: ReactNode; label: string }) {
    return (
        <li className="py-2">
            <div className="flex items-center">
                <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-slate-500 bg-slate-50 mr-3">
                    {icon}
                </span>
                <h4 className="text-slate-500">{label}</h4>
            </div>
        </li>
    );
}

function VimeoPlayer({ src, side, className = "" }: { src: string; side: "vimeog" | "vimeod"; className?: string }) {
    return (
        <div className={`w-full md:w-6/12 px-4 pt-12 md:pt-0 ${className}`}>
            <iframe
                title="vimeo-player"
                src={src}
                width="640"
                height="360"
                frameBorder="0"
                allowFullScreen
                className={`max-w-full rounded-lg shadow-xl px-2 py-1 ${side}`}
            />
        </div>
    );
}

/* ---------- Page ---------- */

interface IndexPageProps {
    /** Remplace le hero « séracs à la Jonction » (idée A). */
    hero?: ReactNode;
    /** Scène insérée juste après le hero (idée B). */
    afterHero?: ReactNode;
    /** Élément fixe par-dessus la page (idée C). */
    overlay?: ReactNode;
    /** Page de démo : navbar à ancres, sélecteur de démo en bas. */
    demo?: boolean;
    /** Rail de chapitres à droite (liste ordonnée des sections). */
    chapters?: Chapter[];
}

export default function IndexPage({ hero, afterHero, overlay, demo = false, chapters }: IndexPageProps) {
    return (
        // overflow-x-clip (et non hidden) : hidden casserait le `position: sticky` des scènes immersives
        <div className="relative w-full min-h-screen font-['Paris2024'] bg-white overflow-x-clip">
            <Navbar links={demo ? DEMO_NAV_LINKS : undefined} />
            {hero ?? <Hero />}
            {afterHero}
            {demo && <DemoSwitcher />}
            {chapters && <ChapterNav chapters={chapters} />}
            {overlay}

            {/* Présentation */}
            <section id="profil" className="w-full bg-white py-24 lg:py-32 px-6">
                <Reveal className="container mx-auto max-w-6xl flex flex-col md:flex-row items-center gap-12 md:gap-16">
                    <div className="w-full md:w-7/12 font-['Paris2024']">
                        <h2 className="text-4xl md:text-6xl font-normal tracking-tighter leading-none">
                            <span className="bg-gradient-to-br from-[#0075FF] to-[#f336f0] bg-clip-text text-transparent">
                                Briac Le Meillat
                            </span>
                        </h2>
                        <p className="mt-8 text-xl md:text-2xl leading-snug text-zinc-900">
                            étudiant en 2ème année de Réseaux &amp; Télécom
                            <br />à l'IUT de Béthune
                        </p>
                        <p className="mt-4 text-xl md:text-2xl leading-snug text-zinc-600">
                            stagiaire réseaux Multivrac, Eiffage
                        </p>
                        <p className="mt-4 text-xl md:text-2xl leading-snug text-zinc-600">4mois/an aux Contamines</p>
                    </div>
                    <div className="w-full md:w-5/12">
                        <PortraitPhoto src={portrait2906} alt="Briac au travail dans un local technique réseau" />
                    </div>
                </Reveal>
            </section>

            {/* Eiffage */}
            <section id="eiffage" className="w-full bg-white py-24 lg:py-32 px-6">
                <Reveal className="container mx-auto max-w-6xl flex flex-col gap-12">
                    <div className="flex flex-col md:flex-row items-center gap-12 md:gap-16">
                        <div className="w-full md:w-5/12">
                            <PortraitPhoto src={eiffage2911} alt="Baie réseau, déploiement chez Eiffage Énergies" />
                        </div>
                        <div className="w-full md:w-7/12">
                            <p className="text-sm uppercase tracking-widest text-zinc-500 font-semibold">
                                SCTG Développement pour Eiffage Énergies · Juin 2026
                            </p>
                            <h3 className="mt-3 text-2xl md:text-3xl font-semibold text-zinc-900">
                                Stagiaire technicien réseaux
                            </h3>
                            <p className={SECTION_TEXT}>
                                Dans le cadre de la construction du nouveau siège d'Eiffage Énergies, stage de
                                technicien réseau pendant le déploiement des réseaux GTB et tertiaires, aux côtés de
                                l'ingénieur ayant dessiné l'infrastructure.
                            </p>
                            <ul className="list-disc pl-6 text-lg font-light leading-relaxed text-slate-600">
                                <li>mise en œuvre et contrôle de segmentation L2 (VLAN)</li>
                                <li>mise en œuvre et déploiement de réseaux WLAN</li>
                                <li>mise en œuvre et déploiement de routage intra-site</li>
                            </ul>
                        </div>
                    </div>
                </Reveal>
            </section>

            {/* Multivrac */}
            <section id="multivrac" className="w-full bg-white py-24 lg:py-32 px-6">
                <Reveal className="container mx-auto max-w-6xl flex flex-col gap-12">
                    <div className="flex flex-col md:flex-row items-center gap-12 md:gap-8">
                        <div className="w-full md:w-5/12 md:pr-8">
                            <p className="text-sm uppercase tracking-widest text-zinc-500 font-semibold">
                                Multivrac S.A. (port du Havre) · Mars 2023
                            </p>
                            <h3 className="mt-3 text-2xl md:text-3xl font-semibold text-zinc-900">
                                Stagiaire maintenance réseaux de télécommunications
                            </h3>
                            <p className={SECTION_TEXT}>
                                Observation, au sein du service informatique, de la gestion quotidienne du réseau dans
                                un contexte mixte : réseau d'automates, réseau de supervision et réseau tertiaire.
                            </p>
                            <p className="text-lg font-light leading-relaxed text-slate-600">
                                Images aériennes filmées au drone, avec l'autorisation de l'entreprise.
                            </p>
                        </div>
                        <VimeoPlayer
                            src="https://player.vimeo.com/video/697009477"
                            side="vimeod"
                            className="md:ml-auto"
                        />
                    </div>
                </Reveal>
            </section>

            {/* Montagne + SIV */}
            <section id="contamines" className="mt-24 pb-40 relative bg-slate-100">
                <Wave fill="text-slate-100" className="-mt-20 top-0 bottom-auto left-0 right-0 w-full absolute h-20" />
                <a id="mes_photos" />
                <div className="container mx-auto">
                    <div className="flex flex-wrap items-center">
                        <div className="w-full md:w-6/12 px-4 mr-auto ml-auto mt-32">
                            <div className="justify-center flex flex-wrap relative">
                                <div className="my-4 w-full lg:w-6/12 px-4">
                                    <PhotoCard thumb={th2_106} full="briac.cf/briac-106_hbqbnk" caption="le mont Blanc" />
                                    <PhotoCard thumb={th2_105} full="briac.cf/briac-105_afrkfs" caption="le dernier dôme de Miage" />
                                    <PhotoCard thumb={th2_104} full="briac.cf/briac-104_snszyc" caption="la vallée des Contamines" />
                                </div>
                                <div className="my-4 w-full lg:w-6/12 px-4 lg:mt-16">
                                    <PhotoCard thumb={th2_103} full="briac.cf/briac-103_h9af5a" caption="combe d'Armancette" />
                                    <PhotoCard thumb={th2_107} full="briac.cf/briac-107_rkqwah" caption="séracs à la Jonction" />
                                    <PhotoCard thumb={th2_108} full="briac.cf/briac-108_syruh1" caption="fœhn sur l'arrête des bosses" />
                                </div>
                            </div>
                        </div>
                        <div className="w-full md:w-4/12 px-12 md:px-4 ml-auto mr-auto mt-48">
                            <h3 className="text-3xl mb-2 font-semibold leading-normal">
                                4 mois par an aux Contamines
                            </h3>
                            <p className={SECTION_TEXT}>
                                Quatre mois par an, la vallée des Contamines est mon quotidien. Ces images sont prises
                                autour de chez moi : le mont Blanc, le dôme de Miage, la combe d'Armancette, la
                                Jonction. Trail, parapente, ski, alpinisme : je connais ce terrain.
                            </p>
                            <div className="block pb-6">
                                <Tag>Contamines</Tag>
                                <Tag>Trail</Tag>
                                <Tag>Parapente</Tag>
                                <Tag>Ski</Tag>
                                <Tag>Alpinisme</Tag>
                            </div>
                        </div>
                    </div>
                </div>

                {/* SIV avec Cime et Ciel */}
                <a id="diffuser" />
                <div id="siv" className="container mx-auto px-4 pt-48">
                    <div className="items-center flex flex-wrap">
                        <div className="w-full md:w-5/12 ml-auto px-12 md:px-4">
                            <div className="md:pr-12">
                                <h3 className="text-3xl font-semibold">Stage de Parapente avec Cime et Ciel</h3>
                                <p className="mt-4 text-lg leading-relaxed text-slate-500">
                                    J'ai effectué plusieurs stages de pilotage en parapente avec Cime et Ciel, une entreprise locale des Contamines.
                                </p>
                                <ul className="list-none mt-6">
                                    <BulletItem icon={<Wind size={14} />} label="Parapente" />
                                    <BulletItem icon={<MapPin size={14} />} label="Contamines" />
                                </ul>
                            </div>
                        </div>
                        <VimeoPlayer
                            src="https://player.vimeo.com/video/692728254?h=ff2123effc"
                            side="vimeod"
                            className="mr-auto"
                        />
                    </div>
                </div>
            </section>

            <FavoriteProjects />
            <TechnologiesEtudiees />
            <CertificationCards />

            <Footer />
        </div>
    );
}
