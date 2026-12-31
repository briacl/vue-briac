import HomeLayout from "@/Components/HomeLayout";
import ParcoursScene from "@/Components/immersive/ParcoursScene";
import NextStepButton from "@/Components/immersive/NextStepButton";
import type { NavbarAnchor } from "@/Components/Navbar";

// Ancres `etape-n` placées dans la scène du parcours.
const NAV_LINKS: NavbarAnchor[] = [
    { label: "Profil", href: "#profil" },
    { label: "Multivrac", href: "#etape-1" },
    { label: "IUT", href: "#etape-2" },
    { label: "Eiffage", href: "#etape-3" },
    { label: "McFly", href: "#etape-4" },
    { label: "Harnes", href: "#etape-5" },
    { label: "Parapente", href: "#etape-6" },
    { label: "Montagne", href: "#etape-7" },
];

// Le bouton « Contact » de la navbar mène à la page /contact (seule autre page liée depuis l'accueil).
const CONTACT_HREF = "/contact";

/**
 * Page d'accueil officielle — « Mon parcours, une évolution » :
 * présentation, puis 8 étapes en une scène. Le bouton « étape suivante » (en bas) enchaîne les épisodes.
 */
export default function Home() {
    return (
        <HomeLayout
            content="intro"
            afterIntro={<ParcoursScene />}
            overlay={<NextStepButton />}
            navLinks={NAV_LINKS}
            contactHref={CONTACT_HREF}
        />
    );
}
