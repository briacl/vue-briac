import { motion } from "framer-motion";
import { lightBox } from "@/utils/images";

import mcfly from "@/assets/projects/mcfly.png";

/**
 * Section « Participation au développement » (structure reprise de « Projets Préférés
 * de l'IUT » de briac-le-meillat). Pour ajouter un site : importer sa capture depuis
 * src/assets/projects/ et renseigner `image` et `url`.
 */
interface Project {
    title: string;
    image?: string;
    url?: string;
}

const PROJECTS: Project[] = [
    // { title: "Site web 1" },
    { title: "McFly Parapente Chamonix", image: mcfly, url: "https://www.mcfly-parapente.com/" },
    // { title: "Site web 3" },
];

const APPLE_BEZIER = [0.21, 0.47, 0.32, 0.98] as const;

export default function FavoriteProjects() {
    const handleOpen = (project: Project) => {
        if (project.url) window.open(project.url, "_blank", "noopener,noreferrer");
        else if (project.image) lightBox(project.image);
    };

    return (
        <section id="projets" className="w-full bg-white flex flex-col items-center justify-center py-32 lg:py-48 px-6 relative z-20">
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-10% 0px -10% 0px" }}
                transition={{ duration: 1, ease: APPLE_BEZIER }}
                className="flex flex-col items-center gap-12 w-full max-w-7xl"
            >
                <h2 className="text-3xl md:text-5xl font-normal tracking-tighter leading-none font-['Paris2024'] text-center">
                    <span className="text-zinc-900">Participation au développement</span>
                </h2>

                <div className="flex flex-wrap justify-center gap-6 w-full">
                    {PROJECTS.map((project, i) => (
                        <motion.a
                            key={project.title}
                            href={project.url}
                            target={project.url ? "_blank" : undefined}
                            rel="noopener noreferrer"
                            onClick={(e) => {
                                if (!project.url) {
                                    e.preventDefault();
                                    handleOpen(project);
                                }
                            }}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.1 * i, duration: 0.8, ease: APPLE_BEZIER }}
                            className="w-full max-w-2xl group cursor-pointer flex flex-col gap-4"
                        >
                            <div className="w-full aspect-[16/9] rounded-3xl overflow-hidden bg-zinc-100 border border-slate-200/60 shadow-[0_8px_30px_rgba(0,0,0,0.04)] group-hover:shadow-[0_20px_40px_rgba(0,0,0,0.12)] transition-all duration-500 group-hover:scale-[1.03] group-hover:-translate-y-1 relative">
                                {project.image ? (
                                    <img
                                        src={project.image}
                                        alt={project.title}
                                        loading="lazy"
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-sm text-zinc-400">
                                        Aucune image
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-500" />
                            </div>
                            <h3 className="text-center text-zinc-800 text-lg group-hover:text-brand-start transition-colors duration-300">
                                {project.title}
                            </h3>
                        </motion.a>
                    ))}
                </div>
            </motion.div>
        </section>
    );
}
