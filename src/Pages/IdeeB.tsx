import IndexPage from "./IndexPage";
import LiftNetworkScene from "@/Components/immersive/LiftNetworkScene";
import { BASE_CHAPTERS } from "@/Components/immersive/chapters";

// La scène de la remontée s'insère juste après le hero : on l'ajoute à la liste des chapitres.
const CHAPTERS = [BASE_CHAPTERS[0], { id: "remontee", label: "Remontée" }, ...BASE_CHAPTERS.slice(1)];

/** Idée B — « Une remontée est un réseau » : scrollytelling sur la vallée des Contamines. */
export default function IdeeB() {
    return <IndexPage demo afterHero={<LiftNetworkScene />} chapters={CHAPTERS} />;
}
