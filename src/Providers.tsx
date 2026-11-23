import React from "react";
import { HeroUIProvider } from "@heroui/react";
import { ThemeProvider } from "./Contexts/ThemeProvider";

/**
 * Centralise les providers de l'application (du plus externe au plus interne) :
 *  ThemeProvider → thème clair/sombre
 *  HeroUIProvider → composants UI
 */
export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <ThemeProvider>
            <HeroUIProvider>{children}</HeroUIProvider>
        </ThemeProvider>
    );
}
