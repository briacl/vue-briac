import { Cloudinary } from "@cloudinary/url-gen";
import { quality } from "@cloudinary/url-gen/actions/delivery";
import { fill } from "@cloudinary/url-gen/actions/resize";
import * as basiclightbox from "basiclightbox";

const cloudinary = new Cloudinary({ cloud: { cloudName: "briacl" } });

/** URL Cloudinary optimisée (qualité et format auto), redimensionnée si demandé. */
export function getCloudinaryUrl(img: string, width?: number, height?: number): string {
    const image = cloudinary.image(img);
    if (width !== undefined || height !== undefined) {
        let resize = fill();
        if (width !== undefined) resize = resize.width(width);
        if (height !== undefined) resize = resize.height(height);
        image.resize(resize);
    }
    return image.delivery(quality("auto")).format("auto").toURL();
}

/** Affiche une image en plein écran. */
export function lightBox(url: string): void {
    basiclightbox.create(`<img src="${url}" />`).show();
}
