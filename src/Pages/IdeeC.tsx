import IndexPage from "./IndexPage";
import AltimeterHUD from "@/Components/immersive/AltimeterHUD";
import { BASE_CHAPTERS } from "@/Components/immersive/chapters";

/** Idée C — altimètre de vol : l'altitude descend au fil du scroll, les sections sont des balises. */
export default function IdeeC() {
    return <IndexPage demo overlay={<AltimeterHUD chapters={BASE_CHAPTERS} />} />;
}
