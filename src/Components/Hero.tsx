import { motion } from "framer-motion";
import { getCloudinaryUrl, lightBox } from "@/utils/images";
import heroImg from "@/assets/img/briac-107.jpg";

const APPLE_BEZIER = [0.21, 0.47, 0.32, 0.98] as const;

/** Grand affichage d'image sous la navbar (même mise en forme que le hero de briac-le-meillat). */
export default function Hero() {
    return (
        <section
            id="top"
            className="w-full bg-white flex flex-col items-center justify-center pt-[124px] pb-24 px-6 overflow-hidden"
        >
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, ease: APPLE_BEZIER }}
                className="flex flex-col items-center gap-6 w-full max-w-6xl"
            >
                <h2 className="text-3xl md:text-4xl lg:text-5xl font-normal tracking-tighter leading-none font-['Paris2024'] text-center">
                    <span className="bg-gradient-to-br from-[#0075FF] to-[#f336f0] bg-clip-text text-transparent select-none">
                        Séracs à la Jonction
                    </span>
                </h2>
                <motion.div
                    initial={{ opacity: 0, y: 40, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 1.2, ease: APPLE_BEZIER }}
                    className="w-full cursor-pointer rounded-[2rem] transition-all duration-500 hover:scale-[1.015] border border-slate-100/80"
                    style={{ boxShadow: "0 20px 60px rgba(0,0,0,0.12), 0 4px 16px rgba(0,0,0,0.08)" }}
                    onClick={() => lightBox(getCloudinaryUrl("briac.cf/briac-107_rkqwah"))}
                >
                    <img src={heroImg} alt="Séracs à la Jonction" className="w-full object-cover rounded-[2rem]" />
                </motion.div>
            </motion.div>
        </section>
    );
}
