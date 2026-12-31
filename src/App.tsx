import { ComponentType, lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Providers } from "./Providers";
import Home from "./Pages/Home";
import Contact from "./Pages/Contact";

/**
 * Pages d'archive (ancienne accueil `/old`, démos `/idee-a`, `/idee-c`, `/idee-d`).
 * Ces fichiers ne sont pas versionnés (.gitignore) : ils sont découverts à la compilation.
 * Présents en local, leurs routes existent ; absents (GitHub, Cloudflare), il n'y a aucune route
 * et aucun import à résoudre, donc le build n'échoue pas.
 */
const archiveModules = import.meta.glob<{ default: ComponentType }>(["./Pages/OldHome.tsx", "./Pages/demos/*.tsx"]);

const archiveRoutes = Object.entries(archiveModules).map(([file, load]) => {
    const name = file.split("/").pop()!.replace(".tsx", ""); // « OldHome », « IdeeA »…
    const path = name === "OldHome" ? "/old" : `/${name.replace(/^Idee/, "idee-").toLowerCase()}`;
    return { path, Component: lazy(load) };
});

export default function App() {
    return (
        <Providers>
            <BrowserRouter>
                <Suspense fallback={null}>
                    <Routes>
                        {/* Page officielle : la seule visible depuis le site */}
                        <Route path="/" element={<Home />} />
                        <Route path="/contact" element={<Contact />} />
                        {/* Archives et démos locales : aucun lien n'y mène */}
                        {archiveRoutes.map(({ path, Component }) => (
                            <Route key={path} path={path} element={<Component />} />
                        ))}
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </Suspense>
            </BrowserRouter>
        </Providers>
    );
}
