/** Séparateur en vague (SVG) entre deux sections. `fill` = classe de couleur du texte. */
export default function Wave({ fill, className = "" }: { fill: string; className?: string }) {
    return (
        <div className={className} style={{ transform: "translateZ(0)" }}>
            <svg
                className="absolute bottom-0 overflow-hidden"
                xmlns="http://www.w3.org/2000/svg"
                preserveAspectRatio="none"
                version="1.1"
                viewBox="0 0 2560 100"
                x="0"
                y="0"
            >
                <polygon className={`${fill} fill-current`} points="2560 0 2560 100 0 100" />
            </svg>
        </div>
    );
}
