import { Link, useLocation } from "react-router-dom";

const ITEMS = [
    { to: "/", label: "Actuelle" },
    { to: "/idee-a", label: "A · Cinéma" },
    { to: "/idee-b", label: "B · Remontée" },
    { to: "/idee-c", label: "C · Vol" },
];

/** Pilule fixe en bas : permet de comparer les versions en un clic, la version courante est en surbrillance. */
export default function DemoSwitcher() {
    const { pathname } = useLocation();

    return (
        <nav
            aria-label="Comparer les idées"
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[120] flex items-center gap-1 p-1.5 rounded-full bg-white/75 backdrop-blur-xl border border-black/5 shadow-[0_8px_32px_rgba(0,0,0,0.12)] max-w-[94vw]"
        >
            {ITEMS.map(({ to, label }) => {
                const isActive = pathname === to;
                return (
                    <Link
                        key={to}
                        to={to}
                        aria-current={isActive ? "page" : undefined}
                        className={`px-3 sm:px-4 py-2 rounded-full text-[11px] sm:text-xs tracking-wide whitespace-nowrap transition-colors duration-300 ${
                            isActive ? "bg-zinc-900 text-white" : "text-zinc-600 hover:text-zinc-900 hover:bg-black/5"
                        }`}
                    >
                        {label}
                    </Link>
                );
            })}
        </nav>
    );
}
