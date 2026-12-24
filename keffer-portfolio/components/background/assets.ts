// Background — ALLOY. The files the WebGL world is drawn from.

import { withBase } from "@/lib/basePath";
import type { Quality } from "./build";

const at = (file: string) => withBase(`/assets/background/${file}`);

/** The skies the chrome reflects: blue, and white. */
export const ENV: Record<Quality, [string, string]> = {
  full: [at("env-sky.jpg"), at("env-white.jpg")],
  lite: [at("env-sky-1k.jpg"), at("env-white-1k.jpg")],
};
/** The sky at the end of the Dive. */
export const END_SKY: Record<Quality, string> = { full: at("end-sky.jpg"), lite: at("end-sky-1k.jpg") };
/** The graphite smudge inside each of the two masses. */
export const GRAPHITE = { nucleus: at("graphite-nucleus.webp"), contact: at("graphite-contact.webp") };
/** The folder of the print layout's sky panels. */
export const PANELS = at("panels/");
/** The paper's grain, a 256 css px tile. Greyscale, so not a WebP: see make_panels.py. */
export const GRAIN = at("paper-grain.png");
