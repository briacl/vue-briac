import { FormEvent, ReactNode, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle, Mail, MapPin } from "lucide-react";
import Navbar from "@/Components/Navbar";
import Footer from "@/Components/Footer";

/** Adresse affichée sur la page et proposée en secours si l'envoi échoue. */
const CONTACT_EMAIL = "briac.le.meillat@gmail.com";
/** Origine indiquée dans le mail reçu (visible de moi seul). */
const SITE = "briac.pp.ua";

const ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT;
/**
 * `true` une fois le Worker corrigé (échappement HTML, objet, origine gérés côté serveur) :
 * la page envoie alors les textes bruts. `false` (Worker d'origine) : la page prépare elle-même
 * le HTML sûr et ajoute l'objet et l'origine au message.
 */
const WORKER_V2 = import.meta.env.VITE_CONTACT_WORKER_V2 === "true";

const MIN_FILL_MS = 3000; // en dessous, on suppose un robot
const MAX_MESSAGE = 3000;
const EASE = [0.21, 0.47, 0.32, 0.98] as const;

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const withLineBreaks = (s: string) => escapeHtml(s).replace(/\r?\n/g, "<br>");

const FIELD =
    // border-0 + rounded-none + ring-0 : neutralise le style « encadré » du plugin @tailwindcss/forms, on ne garde que le soulignement
    "block w-full px-0 py-3 border-0 border-b border-zinc-300 rounded-none bg-transparent text-zinc-900 placeholder-zinc-300 focus:outline-none focus:ring-0 focus:border-brand-start transition-colors text-lg";
const LABEL = "block text-[11px] font-neutra-demisc tracking-[0.22em] text-zinc-500 mb-1";

function InfoRow({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
    return (
        <div className="flex gap-5">
            <div className="w-12 h-12 shrink-0 rounded-full bg-white border border-zinc-200 shadow-sm flex items-center justify-center text-brand-start">
                {icon}
            </div>
            <div>
                <p className="text-[11px] font-neutra-demisc tracking-[0.22em] text-zinc-500">{title}</p>
                <div className="mt-1 text-zinc-900 text-lg">{children}</div>
            </div>
        </div>
    );
}

export default function Contact() {
    const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
    const [honeypot, setHoneypot] = useState("");
    const [status, setStatus] = useState<"idle" | "sending" | "success">("idle");
    const [error, setError] = useState<string | null>(null);
    const openedAt = useRef(Date.now());

    const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        setForm((prev) => ({ ...prev, [key]: e.target.value }));

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (status === "sending") return;
        setError(null);

        // Robot : champ piège rempli ou formulaire envoyé trop vite. On fait comme si de rien n'était.
        if (honeypot) {
            setStatus("success");
            return;
        }
        if (Date.now() - openedAt.current < MIN_FILL_MS) {
            setError("Un instant, merci de relire votre message avant de l'envoyer.");
            return;
        }
        if (!ENDPOINT) {
            console.error("VITE_CONTACT_ENDPOINT n'est pas défini.");
            setError(`L'envoi n'est pas disponible pour le moment. Écrivez-moi à ${CONTACT_EMAIL}.`);
            return;
        }

        const name = form.name.trim();
        const email = form.email.trim();
        const subject = form.subject.trim();
        const message = form.message.trim();

        const payload = WORKER_V2
            ? { v: 2, type: "contact", site: SITE, name, email, subject, message }
            : {
                  type: "contact",
                  site: SITE,
                  name: escapeHtml(name),
                  email: escapeHtml(email),
                  subject,
                  message:
                      (subject ? `${withLineBreaks(`Objet : ${subject}`)}<br><br>` : "") +
                      withLineBreaks(message) +
                      `<br><br>— Reçu via ${SITE}`,
              };

        setStatus("sending");
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 15000);
        try {
            const response = await fetch(ENDPOINT, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
                signal: controller.signal,
            });
            const result = await response.json().catch(() => ({}));
            if (!response.ok || !result.success) throw new Error(result.error || "Échec de l'envoi");
            setForm({ name: "", email: "", subject: "", message: "" });
            setStatus("success");
        } catch (err) {
            console.error("Erreur d'envoi du message :", err);
            setError(`Le message n'a pas pu être envoyé. Réessayez, ou écrivez-moi à ${CONTACT_EMAIL}.`);
            setStatus("idle");
        } finally {
            window.clearTimeout(timeout);
        }
    };

    return (
        <div className="min-h-screen bg-white font-neutra-book flex flex-col overflow-x-clip">
            <Navbar links={[{ label: "Accueil", href: "/" }]} />

            <main className="flex-grow flex items-center justify-center px-6 pt-36 pb-24">
                <div className="w-full max-w-[1100px] grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-24 items-center">
                    {/* Informations */}
                    <div>
                        <motion.h1
                            initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
                            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                            transition={{ duration: 1, ease: EASE }}
                            className="text-5xl md:text-7xl font-neutra-demisc tracking-tighter leading-none"
                        >
                            <span className="bg-gradient-to-br from-brand-start to-brand-end bg-clip-text text-transparent">
                                Contact
                            </span>
                        </motion.h1>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.3, ease: EASE }}
                            className="mt-12 space-y-8"
                        >
                            <InfoRow icon={<Mail size={20} />} title="Email">
                                <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-brand-start transition-colors break-all">
                                    {CONTACT_EMAIL}
                                </a>
                            </InfoRow>
                            <InfoRow icon={<MapPin size={20} />} title="Localisation">
                                Les Contamines, 4 mois par an
                                <br />
                                IUT de Béthune
                            </InfoRow>
                        </motion.div>
                    </div>

                    {/* Formulaire */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, delay: 0.2, ease: EASE }}
                        className="w-full max-w-[500px] lg:ml-auto bg-white border border-zinc-200 rounded-[2rem] p-8 lg:p-12 shadow-[0_20px_60px_rgba(0,0,0,0.08)]"
                    >
                        <AnimatePresence mode="wait">
                            {status === "success" ? (
                                <motion.div
                                    key="success"
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.5, ease: EASE }}
                                    className="text-center py-10 space-y-6"
                                >
                                    <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center mx-auto">
                                        <CheckCircle className="h-10 w-10 text-green-500" />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-neutra-demisc text-zinc-900 mb-2">Message envoyé</h2>
                                        <p className="text-zinc-500">Je vous répondrai dès que possible.</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            openedAt.current = Date.now();
                                            setStatus("idle");
                                        }}
                                        className="text-sm text-brand-start hover:underline"
                                    >
                                        Envoyer un autre message
                                    </button>
                                </motion.div>
                            ) : (
                                <motion.form
                                    key="form"
                                    onSubmit={handleSubmit}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="space-y-7"
                                >
                                    <div>
                                        <label htmlFor="name" className={LABEL}>
                                            Nom complet
                                        </label>
                                        <input id="name" name="name" type="text" required maxLength={100} autoComplete="name" className={FIELD} value={form.name} onChange={update("name")} />
                                    </div>
                                    <div>
                                        <label htmlFor="email" className={LABEL}>
                                            Email
                                        </label>
                                        <input id="email" name="email" type="email" required maxLength={200} autoComplete="email" className={FIELD} value={form.email} onChange={update("email")} />
                                    </div>
                                    <div>
                                        <label htmlFor="subject" className={LABEL}>
                                            Objet
                                        </label>
                                        <input id="subject" name="subject" type="text" maxLength={150} className={FIELD} value={form.subject} onChange={update("subject")} />
                                    </div>
                                    <div>
                                        <label htmlFor="message" className={LABEL}>
                                            Message
                                        </label>
                                        <textarea id="message" name="message" required rows={4} maxLength={MAX_MESSAGE} className={`${FIELD} resize-none`} value={form.message} onChange={update("message")} />
                                        <p className="mt-1 text-right text-[11px] text-zinc-400 tabular-nums">
                                            {form.message.length} / {MAX_MESSAGE}
                                        </p>
                                    </div>

                                    {/* Champ piège : invisible pour les humains, rempli par certains robots */}
                                    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                                        <label htmlFor="website">Ne pas remplir</label>
                                        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                                    </div>

                                    <AnimatePresence>
                                        {error && (
                                            <motion.p
                                                role="alert"
                                                initial={{ opacity: 0, y: -6 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0 }}
                                                className="text-sm text-red-600 leading-relaxed"
                                            >
                                                {error}
                                            </motion.p>
                                        )}
                                    </AnimatePresence>

                                    <button
                                        type="submit"
                                        disabled={status === "sending"}
                                        className="w-full flex justify-center items-center gap-2 py-4 px-4 rounded-full text-white bg-zinc-900 hover:bg-brand-start hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 text-base font-neutra-demisc disabled:opacity-50 disabled:hover:scale-100"
                                    >
                                        {status === "sending" ? (
                                            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        ) : (
                                            <>
                                                Envoyer le message
                                                <ArrowRight className="h-4 w-4" />
                                            </>
                                        )}
                                    </button>
                                </motion.form>
                            )}
                        </AnimatePresence>
                    </motion.div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
