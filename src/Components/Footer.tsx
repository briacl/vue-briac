import Wave from "./Wave";

export default function Footer() {
    return (
        <footer className="relative bg-slate-200 pt-8 pb-6">
            <Wave
                fill="text-slate-200"
                className="pointer-events-none overflow-hidden -mt-20 h-20 bottom-auto top-0 left-0 right-0 w-full absolute"
            />
            <div className="container mx-auto px-4">
                <div className="text-center text-sm text-slate-500 font-neutra-demisc py-1">
                    Copyright © {new Date().getFullYear()} Briac Le Meillat .
                </div>
            </div>
        </footer>
    );
}
