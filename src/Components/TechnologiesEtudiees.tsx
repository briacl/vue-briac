import { motion } from "framer-motion";
import { Network } from "lucide-react";

// Contenu repris du CV (« Technologies étudiées »)
const GROUPS = [
    {
        title: "Réseaux",
        items: [
            "TCP/IP (IPv4, IPv6)",
            "WLAN WPA2-Entreprise",
            "Réseaux Microsoft",
            "Active Directory",
            "VoIP CISCO",
            "VoIP SIP Asterisk",
        ],
    },
    {
        title: "Développement",
        items: ["Python", "Typescript", "React", "TailwindCSS"],
    },
];

const APPLE_BEZIER = [0.21, 0.47, 0.32, 0.98] as const;

export default function TechnologiesEtudiees() {
    return (
        <section id="technologies" className="w-full bg-white flex flex-col items-center justify-center py-24 px-6 relative z-20">
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-10% 0px -10% 0px" }}
                transition={{ duration: 1, ease: APPLE_BEZIER }}
                className="flex flex-col items-center gap-16 w-full max-w-6xl"
            >
                <div className="text-center flex flex-col items-center">
                    <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 mb-6">
                        <Network size={24} />
                    </div>
                    <h2 className="text-3xl md:text-5xl font-normal tracking-tighter leading-none font-['Paris2024']">
                        <span className="text-zinc-900">Technologies étudiées</span>
                    </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-8 w-full">
                    {GROUPS.map((group, index) => (
                        <motion.div
                            key={group.title}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.15 * index, duration: 0.8, ease: APPLE_BEZIER }}
                            className="flex flex-col items-center gap-6"
                        >
                            <h3 className="text-xl text-zinc-900">{group.title}</h3>
                            <div className="flex flex-wrap justify-center gap-3">
                                {group.items.map((item) => (
                                    <span
                                        key={item}
                                        className="px-4 py-2 rounded-full bg-zinc-100 border border-slate-200/60 text-sm text-zinc-700 shadow-[0_4px_14px_rgba(0,0,0,0.04)]"
                                    >
                                        {item}
                                    </span>
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </motion.div>
        </section>
    );
}
