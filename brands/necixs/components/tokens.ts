import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Soft festive palette, picked from the clothes themselves (red, elf green, cream).
export const C = {
  cream: "#FFF9F1",
  glass: "rgba(255, 250, 243, 0.93)",
  red: "#C8102E",
  redDark: "#9B0C22",
  pine: "#2E7D4F",
  pineLight: "#4E9B69",
  pineDark: "#1D5A38",
  green: "#1E6B45",
  twig: "#6B4A2E",
  gold: "#D4A24C",
  ink: "#2A2622",
  inkSoft: "#5B524A",
} as const;

// Nunito (OFL, from @fontsource/nunito), shipped locally: rounded, soft, kid-friendly.
export const FONT = "Nunito necixs";
const CYR = "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116";
export const fontsLoaded = Promise.all(
  ["700", "800", "900"].flatMap((w) => [
    loadFont({ family: FONT, url: staticFile(`necixs/fonts/nunito-latin-${w}-normal.woff2`), weight: w }),
    loadFont({
      family: FONT,
      url: staticFile(`necixs/fonts/nunito-cyrillic-${w}-normal.woff2`),
      weight: w,
      unicodeRange: CYR,
    }),
  ]),
);

export const SHADOW = "0 18px 40px rgba(80, 30, 20, 0.18), 0 4px 10px rgba(80, 30, 20, 0.10)";
