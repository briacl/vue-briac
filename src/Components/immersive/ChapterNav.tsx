import { motion } from "framer-motion";
import { Chapter, scrollToId, useActiveChapter } from "./chapters";

/**
 * Rail de points à droite : on voit toujours où l'on est (le chapitre actif est nommé),
 * un clic sur un point mène à la section. Masqué sur mobile (le menu de la navbar prend le relais).
 */
export default function ChapterNav({ chapters }: { chapters: Chapter[] }) {
    const active = useActiveChapter(chapters);

    return (
        <nav
            aria-label="Chapitres de la page"
            className="hidden lg:flex fixed right-6 top-1/2 -translate-y-1/2 z-[110] flex-col items-end gap-3.5"
        >
            {chapters.map((chapter) => {
                const isActive = chapter.id === active;
                return (
                    <button
                        key={chapter.id}
                        type="button"
                        onClick={() => scrollToId(chapter.id)}
                        aria-label={chapter.label}
                        aria-current={isActive ? "true" : undefined}
                        className="group flex items-center gap-3 outline-none"
                    >
                        <span
                            className={`text-xs tracking-[0.18em] uppercase px-3 py-1 rounded-full bg-white/80 backdrop-blur-md text-zinc-800 shadow-sm transition-all duration-300 ${
                                isActive
                                    ? "opacity-100 translate-x-0"
                                    : "opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0"
                            }`}
                        >
                            {chapter.label}
                        </span>
                        <motion.span
                            animate={{ scale: isActive ? 1.6 : 1 }}
                            transition={{ duration: 0.3 }}
                            className={`block w-2.5 h-2.5 rounded-full border border-white/70 shadow ${
                                isActive ? "bg-gradient-to-br from-brand-start to-brand-end" : "bg-zinc-400/80 group-hover:bg-zinc-700"
                            }`}
                        />
                    </button>
                );
            })}
        </nav>
    );
}
