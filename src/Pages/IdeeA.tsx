import IndexPage from "./IndexPage";
import CinematicHero from "@/Components/immersive/CinematicHero";
import { BASE_CHAPTERS } from "@/Components/immersive/chapters";

/** Idée A — hero cinématique : vidéo plein écran + titres au scroll. */
export default function IdeeA() {
    return <IndexPage demo hero={<CinematicHero />} chapters={BASE_CHAPTERS} />;
}
