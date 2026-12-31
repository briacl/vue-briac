import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Navbar inspirée de briac-le-meillat. Par défaut les boutons pointent vers des pages
// qui n'existent pas encore ici : la route `*` redirige vers l'accueil.
const DEFAULT_LINKS = [
    { to: "/blog", label: "Blog" },
    { to: "/scripts", label: "Scripts" },
    { to: "/web", label: "Web" },
    { to: "/net", label: "Net" },
    { to: "/recherches/llm-decouverte", label: "AI" },
    { to: "/contact", label: "Contact" },
];

export interface NavbarAnchor {
    label: string;
    href: string;
}

const LINK_CLASS = "hover:text-gray-900 transition-colors";

/**
 * `links` : si fourni, remplace tous les boutons par de vraies ancres de la page
 * (défilement doux) et masque « AI Assistance » — utilisé par les pages de démo.
 */
export default function Navbar({ links, contactHref }: { links?: NavbarAnchor[]; contactHref?: string }) {
    const location = useLocation();
    const [isMenuOpen, setIsMenuOpen] = React.useState(false);

    const goToAnchor = (href: string) => (e: React.MouseEvent) => {
        setIsMenuOpen(false);
        // « Profil » = tout début du site, comme le logo
        if (href === "#profil") {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
            return;
        }
        const target = document.getElementById(href.replace("#", ""));
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    };

    const items = links
        ? links.map(({ label, href }) => ({ label, href }))
        : [{ label: "Me", href: "#profil" }, ...DEFAULT_LINKS.map(({ label, to }) => ({ label, to }))];

    const renderItem = (item: { label: string; href?: string; to?: string }, className: string) =>
        item.href?.startsWith("/") ? (
            // Lien vers une page du site (ex. « Accueil » depuis /contact)
            <Link key={item.label} to={item.href} className={className} onClick={() => setIsMenuOpen(false)}>
                {item.label}
            </Link>
        ) : item.href ? (
            <a key={item.label} href={item.href} className={className} onClick={goToAnchor(item.href)}>
                {item.label}
            </a>
        ) : (
            <Link key={item.label} to={item.to!} className={className} onClick={() => setIsMenuOpen(false)}>
                {item.label}
            </Link>
        );

    return (
        <nav className="fixed top-6 left-1/2 -translate-x-1/2 w-[92%] md:w-[90%] h-16 bg-white/70 backdrop-blur-md rounded-full px-8 flex items-center justify-between z-[100] border border-blue-500/10 shadow-[0_8px_32px_rgba(0,0,0,0.05)] transition-all duration-500">
            <Link
                to="/"
                onClick={(e) => {
                    // Sur l'accueil : retour en haut de page ; ailleurs : retour à l'accueil
                    if (location.pathname === "/") {
                        e.preventDefault();
                        window.scrollTo({ top: 0, behavior: "smooth" });
                    }
                }}
                className="flex items-center gap-1 hover:opacity-80 transition-opacity whitespace-nowrap"
            >
                <span
                    className="font-neutra-demisc bg-gradient-to-br from-brand-start to-brand-end bg-clip-text text-transparent"
                    style={{ fontSize: "1rem", letterSpacing: "0.15em" }}
                >
                    Briac Le Meillat
                </span>
            </Link>

            <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 items-center gap-8 text-[13px] font-neutra-demisc text-gray-500">
                {items.map((item) => renderItem(item, LINK_CLASS))}
            </div>

            <div className="flex items-center gap-4 text-gray-400 relative">
                {!links && (
                    /* Bouton conservé du modèle, sans action pour l'instant */
                    <button
                        type="button"
                        className="hidden md:flex items-center gap-2 text-[#0071e3] font-bold text-sm h-10 px-4 hover:opacity-70 transition-opacity"
                    >
                        <Sparkles size={15} />
                        AI Assistance
                    </button>
                )}
                {/* Bouton Contact : mène à la page /contact */}
                {contactHref && (
                    <Link
                        to={contactHref}
                        className="hidden md:inline-flex items-center h-10 px-5 rounded-full border border-zinc-900/20 text-[13px] font-neutra-demisc tracking-wide text-zinc-900 transition-colors duration-300 hover:bg-zinc-900 hover:text-white"
                    >
                        Contact
                    </Link>
                )}
                <button
                    type="button"
                    aria-label="Menu"
                    className="md:hidden flex flex-col items-center justify-center gap-1.5 w-8 h-8 focus:outline-none"
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                >
                    <motion.div
                        animate={isMenuOpen ? { rotate: 45, y: 4.5 } : { rotate: 0, y: 0 }}
                        className="w-5 h-[1.5px] bg-gray-900 rounded-full"
                    />
                    <motion.div
                        animate={isMenuOpen ? { rotate: -45, y: -4.5 } : { rotate: 0, y: 0 }}
                        className="w-5 h-[1.5px] bg-gray-900 rounded-full"
                    />
                </button>
            </div>

            <AnimatePresence>
                {isMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.95 }}
                        className="absolute top-20 left-0 w-full bg-white/95 backdrop-blur-xl rounded-[2rem] shadow-2xl border border-gray-100 p-8 flex flex-col gap-6 md:hidden z-[110]"
                    >
                        {items.map((item) => renderItem(item, "text-2xl font-neutra-demisc text-gray-900"))}
                        {contactHref && (
                            <Link to={contactHref} className="text-2xl font-neutra-demisc text-gray-900" onClick={() => setIsMenuOpen(false)}>
                                Contact
                            </Link>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
}
