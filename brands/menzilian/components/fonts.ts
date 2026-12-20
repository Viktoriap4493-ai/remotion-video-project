import { loadFont } from "@remotion/fonts";
import bebas from "../assets/fonts/BebasNeue-Regular.ttf";
import black from "../assets/fonts/Gilroy-Black.ttf";
import extraBold from "../assets/fonts/Gilroy-ExtraBold.ttf";
import medium from "../assets/fonts/Gilroy-Medium.ttf";
import mediumItalic from "../assets/fonts/Gilroy-MediumItalic.ttf";
import semiBoldItalic from "../assets/fonts/Gilroy-SemiBoldItalic.ttf";

// Client brief: Bebas for the hook and EDMONTON, Gilroy ExtraBold in place of
// "Gilroy Bold" (not supplied), Gilroy SemiBold Italic as the accent.
export const BEBAS = "Bebas Neue MANZILIAN";
export const GILROY = "Gilroy MANZILIAN";

export const fontsLoaded = Promise.all([
  loadFont({ family: BEBAS, url: bebas, weight: "400" }),
  loadFont({ family: GILROY, url: medium, weight: "500" }),
  loadFont({ family: GILROY, url: mediumItalic, weight: "500", style: "italic" }),
  loadFont({ family: GILROY, url: semiBoldItalic, weight: "600", style: "italic" }),
  loadFont({ family: GILROY, url: extraBold, weight: "800" }),
  loadFont({ family: GILROY, url: black, weight: "900" }),
]);
